const { Logger } = require('winston');
const { faqTree, answers, followUpMenu } = require('../../data/faqTree');
const { sendTextMessage, sendInteractiveList } = require('../../infrastructure/external/WhatsAppClient');
const analyticsRepository = require('../../infrastructure/repositories/AnalyticsRepository');

const GREETING_KEYWORDS = ['halo', 'hi', 'hello', 'hey', 'menu', 'faq', 'mulai', 'start'];

async function sendMenuNode(to, nodeKey) {
  const node = faqTree[nodeKey];
  if (!node) {
    // console.error(`Node "${nodeKey}" tidak ditemukan di faqTree`);
    Logger.info(`Node "${nodeKey}" tidak ditemukan di faqTree`);
    await sendTextMessage(to, 'Maaf, menu tidak ditemukan. Ketik *menu* untuk kembali.');
    return;
  }
  await sendInteractiveList(to, node.body, node.button, node.sections);
}

async function sendAnswer(to, answerKey) {
  const answerText = answers[answerKey];
  if (!answerText) {
    console.error(`Answer "${answerKey}" tidak ditemukan`);
    await sendTextMessage(to, 'Maaf, jawaban tidak ditemukan. Ketik *menu* untuk kembali.');
    return;
  }
  await sendTextMessage(to, answerText);
  await sendInteractiveList(to, followUpMenu.body, followUpMenu.button, followUpMenu.sections);
}

async function handleTextMessage(from, text) {
  const normalized = text.trim().toLowerCase();
  if (GREETING_KEYWORDS.includes(normalized)) {
    await sendMenuNode(from, 'root');
  } else {
    await sendTextMessage(from, 'Maaf, saya belum memahami pesan Anda. Ketik *menu* untuk melihat daftar FAQ.');
    await sendMenuNode(from, 'root');
  }
}

async function handleInteractiveReply(from, selectedId, selectedTitle) {
  let type = 'unknown';
  if (selectedId.startsWith('node:')) type = 'node';
  if (selectedId.startsWith('answer:')) type = 'answer';

  // Log interaction to DB instead of in-memory store
  await analyticsRepository.logInteraction({
    waId: from,
    action: 'click_faq',
    details: {
      selectedId,
      selectedTitle,
      type
    }
  });

  if (type === 'node') {
    const nodeKey = selectedId.replace('node:', '');
    await sendMenuNode(from, nodeKey);
  } else if (type === 'answer') {
    const answerKey = selectedId.replace('answer:', '');
    await sendAnswer(from, answerKey);
  } else {
    await sendTextMessage(from, 'Maaf, pilihan tidak dikenali. Ketik *menu* untuk kembali.');
  }
}

module.exports = { handleTextMessage, handleInteractiveReply, sendMenuNode };
