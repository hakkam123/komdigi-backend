const axios = require('axios');
const { config } = require('../../config/env');

// ── Base URL Meta Graph API ─────────────────────────────────────────
function getBaseUrl() {
  return `https://graph.facebook.com/${config.GRAPH_VERSION}/${config.PHONE_NUMBER_ID}/messages`;
}

// ── Headers ─────────────────────────────────────────────────────────
function getHeaders() {
  return {
    Authorization: `Bearer ${config.WHATSAPP_TOKEN}`,
    'Content-Type': 'application/json',
  };
}

// ══════════════════════════════════════════════════════════════════════
// sendTextMessage — Kirim pesan teks biasa
// ══════════════════════════════════════════════════════════════════════
async function sendTextMessage(to, text) {
  const payload = {
    messaging_product: 'whatsapp',
    to,
    type: 'text',
    text: { body: text },
  };

  try {
    const response = await axios.post(getBaseUrl(), payload, {
      headers: getHeaders(),
    });
    console.log(`✅ Text message sent to ${to}`);
    return response.data;
  } catch (error) {
    console.error('❌ Gagal mengirim text message:');
    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Data:', JSON.stringify(error.response.data, null, 2));
    } else {
      console.error('   Error:', error.message);
    }
    throw error;
  }
}

// ══════════════════════════════════════════════════════════════════════
// sendInteractiveList — Kirim pesan interactive list
// ══════════════════════════════════════════════════════════════════════
async function sendInteractiveList(to, bodyText, buttonText, sections) {
  const payload = {
    messaging_product: 'whatsapp',
    to,
    type: 'interactive',
    interactive: {
      type: 'list',
      body: { text: bodyText },
      action: {
        button: buttonText,
        sections,
      },
    },
  };

  try {
    const response = await axios.post(getBaseUrl(), payload, {
      headers: getHeaders(),
    });
    console.log(`✅ Interactive list sent to ${to}`);
    console.dir(response.data, { depth: null })
    return response.data;
  } catch (error) {
    console.error('❌ Gagal mengirim interactive list:');
    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Data:', JSON.stringify(error.response.data, null, 2));
    } else {
      console.error('   Error:', error.message);
    }
    throw error;
  }
}

module.exports = { sendTextMessage, sendInteractiveList };
