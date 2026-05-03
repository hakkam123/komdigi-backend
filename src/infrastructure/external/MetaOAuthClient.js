const axios = require('axios');
const maskSecret = require('../../utils/maskSecret');
const { config } = require('../../config/env');

let lastExchangedToken = null;
let lastExchangedTokenPreview = null;
let lastExchangedTokenExpiresIn = null;

/**
 * Service to handle Meta API calls related to Embedded Signup Coexistence
 */
class MetaOAuthService {
  /**
   * Exchange an authorization code for a Meta user access token.
   * @param {string} code The authorization code from Facebook Login
   * @param {string} redirectUri The redirect URI used in the OAuth dialog
   * @param {string} flow The frontend flow identifier
   * @returns {Promise<Object>} The access token response
   */
  async exchangeCodeForToken(code, redirectUri, flow = 'unknown') {
    const appId = config.APP_ID;
    const appSecret = config.APP_SECRET;
    const graphVersion = config.GRAPH_VERSION || 'v25.0';

    if (!appId || !appSecret) {
      throw new Error('APP_ID or APP_SECRET is missing from environment variables');
    }

    const url = `https://graph.facebook.com/${graphVersion}/oauth/access_token`;

    try {
      const params = {
        client_id: appId,
        client_secret: appSecret,
        code,
        redirect_uri: redirectUri
      };

      console.log('[MetaOAuthService] Graph API params:', {
        flow,
        client_id: params.client_id,
        hasClientSecret: !!params.client_secret,
        hasCode: !!params.code,
        redirect_uri: params.redirect_uri
      });

      const response = await axios.get(url, { params });
      const { access_token, expires_in } = response.data;

      console.log('[MetaOAuthService] Exchange success:', {
        flow,
        tokenPreview: maskSecret(access_token),
        redirect_uri: redirectUri
      });

      lastExchangedToken = access_token;
      lastExchangedTokenPreview = maskSecret(access_token);
      lastExchangedTokenExpiresIn = expires_in;

      return {
        success: true,
        accessToken: access_token,
        tokenPreview: lastExchangedTokenPreview,
        expiresIn: lastExchangedTokenExpiresIn,
        exchangeMode: flow || 'unknown'
      };
    } catch (error) {
      const metaError = error.response?.data || error.message;
      console.error('[MetaOAuthService] Exchange failed:', {
        flow,
        redirect_uri: redirectUri,
        metaError
      });

      return {
        success: false,
        message: 'Failed to exchange code for token',
        metaError
      };
    }
  }

  getLastExchangeToken() {
    return lastExchangedToken;
  }

  getLastExchangeTokenPreview() {
    return lastExchangedTokenPreview;
  }

  getLastExchangeTokenExpiresIn() {
    return lastExchangedTokenExpiresIn;
  }

  /**
   * Check the configuration of a phone number (e.g., to verify if it is on business app)
   * @param {string} phoneNumberId The Meta phone number ID
   * @returns {Promise<Object>} The phone number details
   */
  async getPhoneNumberDetails(phoneNumberId, accessToken = null) {
    const graphVersion = config.GRAPH_VERSION || 'v25.0';
    const whatsappToken = accessToken || config.WHATSAPP_TOKEN;
    const tokenSource = accessToken ? 'exchanged_token' : 'whatsapp_token';

    if (!whatsappToken) {
      throw new Error('WHATSAPP_TOKEN is missing from environment variables');
    }

    try {
      console.log(`[MetaOAuthService] Fetching details for phone number ID: ${phoneNumberId}`);
      console.log(`[MetaOAuthService] Token source: ${tokenSource}`);
      const url = `https://graph.facebook.com/${graphVersion}/${phoneNumberId}`;

      const response = await axios.get(url, {
        params: {
          fields: 'id,display_phone_number,verified_name,is_on_biz_app,platform_type,quality_rating,code_verification_status'
        },
        headers: {
          Authorization: `Bearer ${whatsappToken}`
        }
      });

      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      const metaError = error.response?.data || error.message;
      console.error('[MetaOAuthService] Error fetching phone number details:', metaError);
      return {
        success: false,
        message: 'Failed to fetch phone number details',
        metaError: metaError
      };
    }
  }

  async listWabas(accessToken) {
    const graphVersion = process.env.GRAPH_VERSION || 'v25.0';
    if (!accessToken) {
      throw new Error('Access token is required to list WABAs');
    }

    try {
      const url = `https://graph.facebook.com/${graphVersion}/me`;
      const response = await axios.get(url, {
        params: {
          fields: 'whatsapp_business_accounts{id,name,account_review_status,owner_business}'
        },
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      });

      return { success: true, data: response.data?.whatsapp_business_accounts?.data || [] };
    } catch (error) {
      const metaError = error.response?.data || error.message;
      const metaMessage = error.response?.data?.error?.message || '';
      const nonExistingField =
        error.response?.data?.error?.code === 100 &&
        metaMessage.includes('whatsapp_business_accounts');

      if (!nonExistingField) {
        console.error('[MetaOAuthService] Error listing WABAs:', metaError);
        return { success: false, message: 'Failed to list WABAs', metaError };
      }

      console.warn('[MetaOAuthService] Field whatsapp_business_accounts unavailable. Falling back to /me/businesses.');

      try {
        const businessesUrl = `https://graph.facebook.com/${graphVersion}/me/businesses`;
        const businessesResponse = await axios.get(businessesUrl, {
          params: { fields: 'id,name' },
          headers: { Authorization: `Bearer ${accessToken}` }
        });

        const businesses = businessesResponse.data?.data || [];
        const wabas = [];
        const listErrors = [];

        for (const business of businesses) {
          try {
            const wabaUrl = `https://graph.facebook.com/${graphVersion}/${business.id}/owned_whatsapp_business_accounts`;
            const wabaResponse = await axios.get(wabaUrl, {
              params: { fields: 'id,name,account_review_status,owner_business' },
              headers: { Authorization: `Bearer ${accessToken}` }
            });

            const wabaData = wabaResponse.data?.data || [];
            wabaData.forEach((entry) => wabas.push(entry));
          } catch (businessError) {
            const businessMetaError = businessError.response?.data || businessError.message;
            listErrors.push({ businessId: business.id, error: businessMetaError });
          }
        }

        return { success: true, data: wabas, listErrors };
      } catch (fallbackError) {
        const fallbackMetaError = fallbackError.response?.data || fallbackError.message;
        console.error('[MetaOAuthService] Error listing WABAs via /me/businesses:', fallbackMetaError);
        return { success: false, message: 'Failed to list WABAs', metaError: fallbackMetaError };
      }
    }
  }

  async listPhoneNumbersForWaba(wabaId, accessToken) {
    const graphVersion = process.env.GRAPH_VERSION || 'v25.0';
    if (!accessToken) {
      throw new Error('Access token is required to list phone numbers');
    }

    try {
      const url = `https://graph.facebook.com/${graphVersion}/${wabaId}/phone_numbers`;
      const response = await axios.get(url, {
        params: {
          fields: 'id,display_phone_number,verified_name,is_on_biz_app,platform_type,quality_rating,code_verification_status'
        },
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      });

      return { success: true, data: response.data?.data || [] };
    } catch (error) {
      const metaError = error.response?.data || error.message;
      console.error('[MetaOAuthService] Error listing phone numbers:', metaError);
      return { success: false, message: 'Failed to list phone numbers', metaError };
    }
  }

  async debugUserToken(userToken) {
    const graphVersion = config.GRAPH_VERSION || 'v25.0';
    const appId = config.APP_ID;
    const appSecret = config.APP_SECRET;

    if (!appId || !appSecret) {
      throw new Error('APP_ID or APP_SECRET is missing from environment variables');
    }
    if (!userToken) {
      throw new Error('User token is required to debug');
    }

    const url = `https://graph.facebook.com/${graphVersion}/debug_token`;
    const appAccessToken = `${appId}|${appSecret}`;

    try {
      const response = await axios.get(url, {
        params: {
          input_token: userToken,
          access_token: appAccessToken
        }
      });

      return { success: true, data: response.data?.data || {} };
    } catch (error) {
      const metaError = error.response?.data || error.message;
      console.error('[MetaOAuthService] Error debugging token:', metaError);
      return { success: false, message: 'Failed to debug token', metaError };
    }
  }
}

module.exports = new MetaOAuthService();
