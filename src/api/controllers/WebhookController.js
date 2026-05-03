const { config } = require('../../config/env');
const { handleTextMessage, handleInteractiveReply } = require('../../application/services/faqService');

// ══════════════════════════════════════════════════════════════════════
// GET /webhook — Verifikasi webhook dari Meta
// ══════════════════════════════════════════════════════════════════════
function verifyWebhook(req, res) {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  console.log('🔐 Webhook verification request received');
  console.log('   Mode:', mode);
  console.log('   Token:', token ? '***' : '(empty)');

  if (mode === 'subscribe' && token === config.VERIFY_TOKEN) {
    console.log('✅ Webhook verified successfully');
    return res.status(200).send(challenge);
  }

  console.warn('❌ Webhook verification failed - token mismatch');
  return res.status(403).json({ error: 'Forbidden: verify token mismatch' });
}

// ══════════════════════════════════════════════════════════════════════
// POST /webhook — Menerima event dari WhatsApp Cloud API
// ══════════════════════════════════════════════════════════════════════
async function receiveWebhook(req, res) {
  // Balas 200 secepat mungkin agar Meta tidak retry
  res.status(200).json({ status: 'received' });

  try {
    const body = req.body;

    // Log payload masuk
    console.log('\n📩 Incoming webhook payload:');
    console.log(JSON.stringify(body, null, 2));

    // Validasi struktur payload
    if (
      !body.object ||
      !body.entry ||
      !body.entry[0] ||
      !body.entry[0].changes ||
      !body.entry[0].changes[0]
    ) {
      console.log('⚠️  Payload tidak memiliki struktur yang diharapkan, skip.');
      return;
    }

    const changes = body.entry[0].changes[0];
    const value = changes.value;

    if (!value || !value.messages || value.messages.length === 0) {
      console.log('ℹ️  Bukan pesan masuk (mungkin status update), skip.');
      return;
    }

    const message = value.messages[0];
    const from = message.from;       // Nomor pengirim
    const msgId = message.id;        // Message ID
    const timestamp = message.timestamp;
    const msgType = message.type;

    console.log(`\n📱 Pesan dari: ${from}`);
    console.log(`   ID: ${msgId}`);
    console.log(`   Timestamp: ${timestamp}`);
    console.log(`   Type: ${msgType}`);

    // ── Handle text message ──────────────────────────────────────
    if (msgType === 'text') {
      const text = message.text.body;
      console.log(`   Text: "${text}"`);
      await handleTextMessage(from, text);
    }

    // ── Handle interactive list reply ────────────────────────────
    else if (msgType === 'interactive') {
      const interactiveType = message.interactive.type;

      if (interactiveType === 'list_reply') {
        const selectedId = message.interactive.list_reply.id;
        const selectedTitle = message.interactive.list_reply.title;
        console.log(`   List Reply ID: "${selectedId}"`);
        console.log(`   List Reply Title: "${selectedTitle}"`);
        await handleInteractiveReply(from, selectedId, selectedTitle);
      }

      else if (interactiveType === 'button_reply') {
        const selectedId = message.interactive.button_reply.id;
        const selectedTitle = message.interactive.button_reply.title;
        console.log(`   Button Reply ID: "${selectedId}"`);
        console.log(`   Button Reply Title: "${selectedTitle}"`);
        await handleInteractiveReply(from, selectedId, selectedTitle);
      }

      else {
        console.log(`   Interactive type "${interactiveType}" belum di-handle.`);
      }
    }

    // ── Handle tipe lain ─────────────────────────────────────────
    else {
      console.log(`   Tipe pesan "${msgType}" belum di-handle, kirim fallback.`);
      await handleTextMessage(from, '');
    }

  } catch (error) {
    console.error('❌ Error processing webhook:', error.message);
  }
}

module.exports = { verifyWebhook, receiveWebhook };
