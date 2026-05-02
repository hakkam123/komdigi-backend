// ══════════════════════════════════════════════════════════════════════
// Analytics Store — In-memory storage untuk statistik klik FAQ
// ══════════════════════════════════════════════════════════════════════
//
// Nanti bisa diganti dengan database adapter:
//   - PostgreSQL: INSERT INTO faq_clicks (...)
//   - MongoDB:    db.faqClicks.insertOne(...)
//
// Cukup ganti implementasi fungsi di bawah tanpa mengubah
// controller / service yang memanggil.
// ══════════════════════════════════════════════════════════════════════

const faqClicks = [];

/**
 * Catat klik FAQ.
 * @param {Object} data
 * @param {string} data.waId       - Nomor WhatsApp user (tanpa +)
 * @param {string} data.selectedId - ID lengkap, misal "node:pendaftaran"
 * @param {string} data.selectedTitle - Judul opsi yang diklik
 * @param {string} data.type       - "node" atau "answer"
 * @param {string} data.clickedAt  - ISO timestamp
 */
function recordClick({ waId, selectedId, selectedTitle, type, clickedAt }) {
  faqClicks.push({ waId, selectedId, selectedTitle, type, clickedAt });
}

/**
 * Ambil semua data klik.
 */
function getAllClicks() {
  return faqClicks;
}

/**
 * Hitung ringkasan klik per selectedId.
 */
function getClickSummary() {
  const summary = {};
  faqClicks.forEach((click) => {
    if (!summary[click.selectedId]) {
      summary[click.selectedId] = { selectedId: click.selectedId, count: 0 };
    }
    summary[click.selectedId].count++;
  });
  return Object.values(summary).sort((a, b) => b.count - a.count);
}

module.exports = { recordClick, getAllClicks, getClickSummary };
