const { sendTextMessage } = require('../../infrastructure/external/WhatsAppClient');
const { sendMenuNode } = require('../../application/services/faqService');

// ══════════════════════════════════════════════════════════════════════
// POST /test/send-menu — Kirim menu utama ke nomor tertentu
// ══════════════════════════════════════════════════════════════════════
async function testSendMenu(req, res) {
  try {
    const { to } = req.body;

    if (!to) {
      return res.status(400).json({ error: 'Field "to" wajib diisi dengan nomor WhatsApp' });
    }

    await sendMenuNode(to, 'root');
    return res.json({ success: true, message: `Menu utama dikirim ke ${to}` });
  } catch (error) {
    console.error('❌ Test send menu error:', error.message);
    return res.status(500).json({ error: 'Gagal mengirim menu', detail: error.message });
  }
}

// ══════════════════════════════════════════════════════════════════════
// POST /test/send-text — Kirim pesan text ke nomor tertentu
// ══════════════════════════════════════════════════════════════════════
async function testSendText(req, res) {
  try {
    const { to, message } = req.body;

    if (!to || !message) {
      return res.status(400).json({ error: 'Field "to" dan "message" wajib diisi' });
    }

    await sendTextMessage(to, message);
    return res.json({ success: true, message: `Pesan dikirim ke ${to}` });
  } catch (error) {
    console.error('❌ Test send text error:', error.message);
    return res.status(500).json({ error: 'Gagal mengirim pesan', detail: error.message });
  }
}

module.exports = { testSendMenu, testSendText };
