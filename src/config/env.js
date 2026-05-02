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
};

// ── Validasi environment variables ──────────────────────────────────
function validateEnv() {
  const errors = [];

  if (!config.VERIFY_TOKEN) {
    errors.push('❌ VERIFY_TOKEN belum diset di file .env');
  }
  if (!config.WHATSAPP_TOKEN) {
    errors.push('❌ WHATSAPP_TOKEN belum diset di file .env');
  }
  if (!config.PHONE_NUMBER_ID) {
    errors.push('❌ PHONE_NUMBER_ID belum diset di file .env');
  }
  if (!config.APP_ID) {
    errors.push('❌ APP_ID belum diset di file .env');
  }
  if (!config.APP_SECRET) {
    errors.push('❌ APP_SECRET belum diset di file .env');
  }
  if (!config.EMBEDDED_SIGNUP_CONFIG_ID) {
    errors.push('❌ EMBEDDED_SIGNUP_CONFIG_ID belum diset di file .env');
  }

  if (errors.length > 0) {
    console.error('\n══════════════════════════════════════════');
    console.error('  ⚠️  ENVIRONMENT VARIABLE ERROR');
    console.error('══════════════════════════════════════════');
    errors.forEach((err) => console.error(`  ${err}`));
    console.error('\n  Salin .env.example → .env lalu isi nilainya.');
    console.error('══════════════════════════════════════════\n');
    process.exit(1);
  }
}

module.exports = { config, validateEnv };
