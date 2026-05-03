const logger = require('../../config/logger');
const metaOAuthService = require('../../infrastructure/external/MetaOAuthClient');
const maskSecret = require('../../utils/maskSecret');
const { config } = require('../../config/env');

const debugState = {
  lastOAuthFlow: null,
  lastWaEmbeddedSignupEvent: null,
  lastExchangeResult: null,
  targetNumberFound: null,
  updatedAt: null
};

const updateDebugState = (patch) => {
  Object.assign(debugState, patch, { updatedAt: new Date().toISOString() });
};

const maskSensitive = (value) => {
  if (value === null || value === undefined) return value;
  if (typeof value !== 'string') return value;
  if (value.length <= 14) return '***';
  return `${value.slice(0, 8)}...${value.slice(-6)}`;
};

const sanitizeObject = (value) => {
  if (Array.isArray(value)) {
    return value.map((entry) => sanitizeObject(entry));
  }
  if (value && typeof value === 'object') {
    return Object.entries(value).reduce((acc, [key, val]) => {
      if (/token|code|secret/i.test(key)) {
        acc[key] = maskSensitive(String(val));
      } else {
        acc[key] = sanitizeObject(val);
      }
      return acc;
    }, {});
  }
  return value;
};

class EmbeddedSignupController {
  /**
   * Endpoint: GET /api/config/embedded-signup
   * Returns necessary non-secret config for the frontend SDK.
   */
  getConfig(req, res) {
    res.json({
      appId: config.APP_ID,
      configId: config.EMBEDDED_SIGNUP_CONFIG_ID,
      graphVersion: config.GRAPH_VERSION || 'v25.0'
    });
  }

  /**
   * Endpoint: POST /api/whatsapp/exchange-code
   * Exchanges the Facebook Login auth code for an access token.
   */
  async exchangeCode(req, res) {
    const { code, redirectUri, flow } = req.body;

    logger.info('exchange-code request received:', {
      flow: flow || 'unknown',
      hasCode: !!code,
      codePreview: code ? maskSecret(code) : null,
      redirectUri
    });

    if (!code) {
      logger.error('Missing authorization code');
      return res.status(400).json({ success: false, message: 'Missing authorization code' });
    }
    if (!redirectUri) {
      logger.error('Missing redirectUri');
      return res.status(400).json({ success: false, message: 'Missing redirectUri' });
    }

    updateDebugState({
      lastOAuthFlow: flow || 'unknown'
    });

    const result = await metaOAuthService.exchangeCodeForToken(code, redirectUri, flow);
    
    if (result.success) {
      updateDebugState({
        lastExchangeResult: {
          success: true,
          tokenPreview: result.tokenPreview,
          expiresIn: result.expiresIn,
          exchangeMode: result.exchangeMode || 'unknown'
        }
      });

      res.json({
        success: true,
        tokenPreview: result.tokenPreview,
        expiresIn: result.expiresIn,
        exchangeMode: result.exchangeMode || flow || 'unknown'
      });
    } else {
      updateDebugState({
        lastExchangeResult: {
          success: false,
          message: result.message,
          metaError: sanitizeObject(result.metaError || null)
        }
      });

      // Include metaError for debugging purposes (temporary)
      res.status(500).json({
        success: false,
        message: result.message,
        metaError: result.metaError
      });
    }
  }

  /**
   * Endpoint: POST /api/whatsapp/signup-session
   * Receives the WA_EMBEDDED_SIGNUP event payload from the frontend.
   */
  signupSession(req, res) {
    const data = req.body;
    
    logger.info('WA_EMBEDDED_SIGNUP EVENT RECEIVED', {
      event: data.event,
      data: data.data || null
    });
    
    if (data.event === 'FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING') {
      const sessionInfo = data.data || {};
      
      logger.info('Important Onboarding Info', {
        wabaId: sessionInfo.waba_id || 'N/A',
        phoneNumberId: sessionInfo.phone_number_id || 'N/A',
        businessId: sessionInfo.business_id || 'N/A',
        currentStep: sessionInfo.current_step || 'N/A'
      });

      logger.info('Important Onboarding Info', {
        phoneNumberId: sessionInfo.phone_number_id || 'N/A',
        businessId: sessionInfo.business_id || 'N/A',
        currentStep: sessionInfo.current_step || 'N/A'
      });
      logger.info('---------------------------------');
      
      // Save or process these IDs securely in your database if needed
    } else {
      logger.info('Other event info:', JSON.stringify(data, null, 2));
    }
    logger.info('-----------------------------------------\n');

    updateDebugState({
      lastWaEmbeddedSignupEvent: sanitizeObject({
        origin: req.headers.origin || null,
        event: data.event,
        data: data.data || null
      })
    });

    res.json({ success: true, message: 'Session event logged successfully' });
  }

  /**
   * Endpoint: GET /api/whatsapp/phone-number/:phoneNumberId
   * Checks the status of the phone number (is_on_biz_app etc)
   */
  async checkPhoneNumber(req, res) {
    const { phoneNumberId } = req.params;
    const useExchangeToken = req.query.useExchangeToken === '1';

    if (!phoneNumberId) {
      return res.status(400).json({ success: false, message: 'Phone number ID is required' });
    }

    const accessToken = useExchangeToken ? metaOAuthService.getLastExchangeToken() : null;
    if (useExchangeToken && !accessToken) {
      return res.status(400).json({ 
        success: false, 
        message: 'No exchanged token available for read-only checks' 
      });
    }

    const result = await metaOAuthService.getPhoneNumberDetails(phoneNumberId, accessToken);
    
    if (result.success) {
      res.json(result.data);
    } else {
      res.status(500).json(result);
    }
  }

  /**
   * Endpoint: GET /api/whatsapp/verify-coexistence?phone=+62813...
   * Uses the last exchanged token to list WABAs and locate a specific phone number.
   */
  async verifyCoexistence(req, res) {
    const phoneQuery = req.query.phone || '+6281315232230';
    const accessToken = metaOAuthService.getLastExchangeToken();
    const tokenPreview = metaOAuthService.getLastExchangeTokenPreview();
    const responsePayload = {
      success: false,
      tokenScopes: [],
      granularScopes: [],
      candidateWabaIds: [],
      phoneNumbersByWaba: [],
      targetNumberFound: false,
      targetNumber: null,
      diagnosis: 'Verification has not completed yet.',
      nextAction: 'Retry verification after a successful token exchange.'
    };

    logger.info('[EmbeddedSignupController] verify-coexistence request received:', {
      flow: debugState.lastOAuthFlow || 'unknown',
      phoneQuery,
      hasExchangeToken: !!accessToken,
      tokenPreview
    });

    if (!accessToken) {
      responsePayload.diagnosis = 'No exchanged token available for read-only checks.';
      responsePayload.nextAction = 'Complete token exchange first, then retry coexistence verification.';
      return res.status(400).json({
        ...responsePayload,
        message: 'No exchanged token available for read-only checks',
        tokenExchangeStatus: { hasToken: false }
      });
    }

    const debugResult = await metaOAuthService.debugUserToken(accessToken);
    if (!debugResult.success) {
      responsePayload.diagnosis = 'Failed to debug exchanged token.';
      responsePayload.nextAction = 'Inspect debug-token response and retry once token scopes are stable.';
      logger.error('Failed to debug exchanged token.', {
        message: debugResult.message,
        metaError: debugResult.metaError,
        tokenPreview
      });
      return res.status(500).json({
        ...responsePayload,
        message: debugResult.message,
        metaError: debugResult.metaError,
        tokenExchangeStatus: { hasToken: true, tokenPreview }
      });
    }

    const debugData = debugResult.data || {};
    const tokenScopes = debugData.scopes || [];
    const granularScopes = debugData.granular_scopes || [];
    const candidateWabaIds = Array.from(
      new Set(
        granularScopes.flatMap((entry) => entry.target_ids || [])
      )
    );

    const normalize = (value) => String(value || '').replace(/\D/g, '');
    const targetDigits = normalize(phoneQuery);

    const phoneNumbersByWaba = [];
    let targetNumber = null;

    for (const wabaId of candidateWabaIds) {
      const numbersResult = await metaOAuthService.listPhoneNumbersForWaba(wabaId, accessToken);
      if (!numbersResult.success) {
        phoneNumbersByWaba.push({
          wabaId,
          success: false,
          error: numbersResult.metaError || numbersResult.message
        });
        continue;
      }

      const numbers = numbersResult.data || [];
      phoneNumbersByWaba.push({ wabaId, success: true, phoneNumbers: numbers });

      if (!targetNumber) {
        for (const entry of numbers) {
          const displayDigits = normalize(entry.display_phone_number);
          if (displayDigits === targetDigits || displayDigits.endsWith(targetDigits)) {
            targetNumber = {
              wabaId,
              phoneNumberId: entry.id,
              display_phone_number: entry.display_phone_number,
              verified_name: entry.verified_name,
              is_on_biz_app: entry.is_on_biz_app,
              platform_type: entry.platform_type,
              code_verification_status: entry.code_verification_status,
              quality_rating: entry.quality_rating
            };
            break;
          }
        }
      }
    }

    const targetFound = !!targetNumber;
    const diagnosis = targetFound
      ? 'Target number found in candidate WABA list.'
      : 'Token only has access to candidate WABA IDs from granular scopes; target number not found. Manual OAuth succeeded but onboarding likely did not link the target number to the accessible WABA.';

    const nextAction = targetFound
      ? 'Proceed with onboarding validation and ensure FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING event is received.'
      : 'Re-run WhatsApp Business App onboarding and make sure the target number is selected/linked to the WABA shown in granular scopes.';

    updateDebugState({
      targetNumberFound: {
        target: phoneQuery,
        found: targetFound,
        targetNumber
      }
    });

    const discoveredPhoneNumbers = phoneNumbersByWaba.flatMap((entry) =>
      (entry.phoneNumbers || []).map((phoneNumber) => ({
        wabaId: entry.wabaId,
        display_phone_number: phoneNumber.display_phone_number,
        phoneNumberId: phoneNumber.id,
        is_on_biz_app: phoneNumber.is_on_biz_app,
        platform_type: phoneNumber.platform_type
      }))
    );

    logger.info('[EmbeddedSignupController] verify-coexistence result:', {
      flow: debugState.lastOAuthFlow || 'unknown',
      candidateWabaIds,
      discoveredPhoneNumbers,
      targetNumberFound: targetFound
    });

    return res.json({
      success: true,
      tokenScopes,
      granularScopes,
      candidateWabaIds,
      phoneNumbersByWaba,
      targetNumberFound: targetFound,
      targetNumber,
      diagnosis,
      nextAction
    });
  }

  /**
   * Endpoint: GET /api/whatsapp/debug-last-signup
   * Returns the last observed signup-related state (masked).
   */
  debugLastSignup(req, res) {
    res.json({
      success: true,
      debug: debugState
    });
  }

  /**
   * Endpoint: GET /api/whatsapp/debug-token
   * Debugs the last exchanged user token via Graph API debug_token.
   */
  async debugToken(req, res) {
    const accessToken = metaOAuthService.getLastExchangeToken();
    const tokenPreview = metaOAuthService.getLastExchangeTokenPreview();

    if (!accessToken) {
      return res.status(400).json({
        success: false,
        message: 'No exchanged token available to debug',
        tokenExchangeStatus: { hasToken: false }
      });
    }

    const result = await metaOAuthService.debugUserToken(accessToken);
    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: result.message,
        metaError: result.metaError,
        tokenExchangeStatus: { hasToken: true, tokenPreview }
      });
    }

    const data = result.data || {};
    const responsePayload = {
      success: true,
      tokenExchangeStatus: { hasToken: true, tokenPreview },
      debug: {
        is_valid: data.is_valid,
        app_id: data.app_id,
        user_id: data.user_id,
        scopes: data.scopes || [],
        expires_at: data.expires_at,
        granular_scopes: data.granular_scopes || []
      }
    };

    return res.json(responsePayload);
  }
}

module.exports = new EmbeddedSignupController();
