const dotenv = require('dotenv');
const path = require('path');

// Load .env dari root project
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const config = {
  PORT: process.env.PORT || 3000,
  VERIFY_TOKEN: process.env.VERIFY_TOKEN,
  WHATSAPP_TOKEN: process.env.WHATSAPP_TOKEN,
  PHONE_NUMBER_ID: process.env.PHONE_NUMBER_ID,
  GRAPH_VERSION: process.env.GRAPH_VERSION || 'v25.0',
  APP_ID: process.env.APP_ID,
  APP_SECRET: process.env.APP_SECRET,
  EMBEDDED_SIGNUP_CONFIG_ID: process.env.EMBEDDED_SIGNUP_CONFIG_ID,
  ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS,
  DATABASE_URL: process.env.DATABASE_URL,
  JWT_SECRET: process.env.JWT_SECRET,
};

// ── Validasi environment variables ──────────────────────────────────
function validateEnv() {
  const requiredErrors = [];
  const optionalWarnings = [];

  // Variabel yang Benar-benar Wajib
  if (!config.DATABASE_URL) {
    requiredErrors.push('DATABASE_URL belum diset (Prisma butuh ini)');
  }
  if (!config.JWT_SECRET) {
    requiredErrors.push('JWT_SECRET belum diset (Auth butuh ini)');
  }
  if (!config.VERIFY_TOKEN) {
    optionalWarnings.push('VERIFY_TOKEN belum diset (Webhook mungkin tidak jalan)');
  }

  // Variabel Meta (Dibuat opsional agar tidak crash saat testing fitur lain)
  if (!config.WHATSAPP_TOKEN) {
    optionalWarnings.push('WHATSAPP_TOKEN belum diset');
  }
  if (!config.PHONE_NUMBER_ID) {
    optionalWarnings.push('PHONE_NUMBER_ID belum diset');
  }
  if (!config.APP_ID) {
    optionalWarnings.push('APP_ID belum diset');
  }
  if (!config.APP_SECRET) {
    optionalWarnings.push('APP_SECRET belum diset');
  }
  if (!config.EMBEDDED_SIGNUP_CONFIG_ID) {
    optionalWarnings.push('EMBEDDED_SIGNUP_CONFIG_ID belum diset');
  }

  if (optionalWarnings.length > 0) {
    console.warn('\n  BEBERAPA KONFIGURASI BELUM LENGKAP (FITUR META/WHATSAPP MUNGKIN TERBATAS):');
    optionalWarnings.forEach((warn) => console.warn(`   - ${warn}`));
    console.warn('   Tetap menjalankan server untuk fitur lainnya...\n');
  }

  if (requiredErrors.length > 0) {
    console.error('\n ERROR: KONFIGURASI KRUSIAL TIDAK DITEMUKAN:');
    requiredErrors.forEach((err) => console.error(`   - ${err}`));
    process.exit(1);
  }
}

module.exports = { config, validateEnv };
