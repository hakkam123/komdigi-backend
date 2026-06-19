const logger = require('../../config/logger');
const { sendTextMessage, sendInteractiveList } = require('../../infrastructure/external/WhatsAppClient');
const faqRepository = require('../../infrastructure/repositories/FAQRepository');
const analyticsRepository = require('../../infrastructure/repositories/AnalyticsRepository');

const GREETING_KEYWORDS = ['halo', 'hi', 'hello', 'hey', 'menu', 'faq', 'mulai', 'start'];

/**
 * Menampilkan menu utama (daftar kategori)
 */
async function sendRootMenu(to) {
  const categories = await faqRepository.getCategories();
  
  if (categories.length === 0) {
    await sendTextMessage(to, 'Maaf, belum ada kategori FAQ yang tersedia saat ini.');
    return;
  }

  const rows = categories.map(cat => ({
    id: `cat:${cat.id}`,
    title: cat.name,
    description: cat.description || ''
  }));

  const sections = [{ title: 'Kategori FAQ', rows }];
  const body = 'Halo! 👋 \nSelamat datang di layanan FAQ kami.\nSilakan pilih kategori di bawah ini:';
  
  await sendInteractiveList(to, body, 'Lihat FAQ', sections);
}

/**
 * Menampilkan daftar pertanyaan dalam kategori
 */
async function sendCategoryQuestions(to, categoryId) {
  const questions = await faqRepository.getQuestionsByCategory(categoryId);
  
  if (questions.length === 0) {
    await sendTextMessage(to, 'Maaf, belum ada pertanyaan di kategori ini.');
    await sendRootMenu(to);
    return;
  }

  const rows = questions.map(q => ({
    id: `q:${q.id}`,
    title: q.text.length > 24 ? q.text.substring(0, 21) + '...' : q.text,
    description: q.text.length > 24 ? q.text : ''
  }));

  // Tambahkan opsi kembali
  rows.push({
    id: 'node:root',
    title: '⬅️ Kembali',
    description: 'Kembali ke menu utama'
  });

  const sections = [{ title: 'Daftar Pertanyaan', rows }];
  await sendInteractiveList(to, 'Pilih pertanyaan yang ingin Anda ketahui:', 'Pilih FAQ', sections);
}

/**
 * Menampilkan jawaban dan sub-pertanyaan jika ada
 */
async function sendAnswer(to, questionId) {
  const question = await faqRepository.getQuestionWithAnswers(questionId);
  
  if (!question || question.answers.length === 0) {
    await sendTextMessage(to, 'Maaf, jawaban tidak ditemukan.');
    await sendRootMenu(to);
    return;
  }

  const answer = question.answers[0]; // Ambil jawaban pertama
  await sendTextMessage(to, `*${question.text}*\n\n${answer.content}`);

  // Cek apakah ada sub-questions
  const subQuestions = answer.subQuestions;
  if (subQuestions && subQuestions.length > 0) {
    const rows = subQuestions.map(sq => ({
      id: `q:${sq.id}`,
      title: sq.text.length > 24 ? sq.text.substring(0, 21) + '...' : sq.text,
      description: sq.text.length > 24 ? sq.text : ''
    }));

    rows.push({
      id: 'node:root',
      title: '📋 Menu Utama',
      description: 'Kembali ke menu utama'
    });

    const sections = [{ title: 'Pertanyaan Terkait', rows }];
    await sendInteractiveList(to, 'Apakah ada hal lain yang ingin Anda tanyakan?', 'Pilih Opsi', sections);
  } else {
    // Menu follow-up standar jika tidak ada sub-questions
    const sections = [
      {
        title: 'Opsi Lanjutan',
        rows: [
          { id: 'node:root', title: '📋 Menu Utama', description: 'Kembali ke menu utama' },
          { id: 'node:admin', title: '📞 Hubungi Admin', description: 'Bicara dengan admin' }
        ]
      }
    ];
    await sendInteractiveList(to, 'Apa yang ingin Anda lakukan selanjutnya?', 'Pilih Opsi', sections);
  }
}

async function handleTextMessage(from, text) {
  const normalized = text.trim().toLowerCase();
  if (GREETING_KEYWORDS.includes(normalized)) {
    await sendRootMenu(from);
  } else {
    await sendTextMessage(from, 'Maaf, saya belum memahami pesan Anda. Ketik *menu* untuk melihat daftar FAQ.');
    await sendRootMenu(from);
  }
}

async function handleInteractiveReply(from, selectedId, selectedTitle) {
  let type = 'unknown';
  if (selectedId === 'node:root') type = 'root';
  else if (selectedId.startsWith('cat:')) type = 'category';
  else if (selectedId.startsWith('q:')) type = 'question';
  else if (selectedId === 'node:admin') type = 'admin';

  await analyticsRepository.logInteraction({
    waId: from,
    action: 'click_faq',
    details: { selectedId, selectedTitle, type }
  });

  if (type === 'root') {
    await sendRootMenu(from);
  } else if (type === 'category') {
    const categoryId = selectedId.replace('cat:', '');
    await sendCategoryQuestions(from, categoryId);
  } else if (type === 'question') {
    const questionId = selectedId.replace('q:', '');
    await sendAnswer(from, questionId);
  } else if (type === 'admin') {
    await sendTextMessage(from, 'Silakan hubungi admin kami di nomor +62 812-xxxx-xxxx.');
  } else {
    await sendTextMessage(from, 'Maaf, pilihan tidak dikenali. Ketik *menu* untuk kembali.');
  }
}

module.exports = { handleTextMessage, handleInteractiveReply, sendRootMenu };

