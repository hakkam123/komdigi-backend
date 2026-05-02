const axios = require('axios');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function diagnoseV3() {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.PHONE_NUMBER_ID;
  const wabaId = process.env.WABA_ID;

  console.log('--- DIAGNOSA V3 ---');
  
  // 1. Cek Phone ID
  try {
    console.log(`\n1. Mengecek Phone ID: ${phoneId}...`);
    const resPhone = await axios.get(`https://graph.facebook.com/v21.0/${phoneId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    console.log('✅ Phone ID OK:', JSON.stringify(resPhone.data, null, 2));
  } catch (error) {
    console.log('❌ Gagal akses Phone ID:');
    console.log(JSON.stringify(error.response ? error.response.data : error.message, null, 2));
  }

  // 2. Cek WABA ID
  try {
    console.log(`\n2. Mengecek WABA ID: ${wabaId}...`);
    const resWaba = await axios.get(`https://graph.facebook.com/v21.0/${wabaId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    console.log('✅ WABA ID OK:', JSON.stringify(resWaba.data, null, 2));
  } catch (error) {
    console.log('❌ Gagal akses WABA ID:');
    console.log(JSON.stringify(error.response ? error.response.data : error.message, null, 2));
  }
}

diagnoseV3();
