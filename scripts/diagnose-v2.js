const axios = require('axios');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function diagnoseV2() {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.PHONE_NUMBER_ID;
  const versions = ['v21.0', 'v20.0']; // Coba versi yang stabil

  console.log('--- DIAGNOSA V2 ---');
  
  // 1. Cek akses ke Phone Number Object
  try {
    console.log(`\n1. Mengecek akses ke Phone ID: ${phoneId} (v21.0)...`);
    const resInfo = await axios.get(`https://graph.facebook.com/v21.0/${phoneId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    console.log('✅ Akses OK:', resInfo.data);
  } catch (error) {
    console.log('❌ Akses Gagal:', error.response ? error.response.data.error.message : error.message);
  }

  // 2. Cek List Templates (memastikan whatsapp_business_management permission)
  try {
    console.log(`\n2. Mengecek list templates (WABA ID: ${process.env.WABA_ID})...`);
    const resTemp = await axios.get(`https://graph.facebook.com/v21.0/${process.env.WABA_ID}/message_templates`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    console.log('✅ Template list OK (Token punya izin management)');
  } catch (error) {
    console.log('❌ Template list Gagal:', error.response ? error.response.data.error.message : error.message);
  }

  // 3. Coba kirim hello_world dengan v21.0
  try {
    console.log(`\n3. Mencoba kirim hello_world via v21.0...`);
    const resSend = await axios.post(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
      messaging_product: "whatsapp",
      to: "6285218443945",
      type: "template",
      template: { name: "hello_world", language: { code: "en_US" } }
    }, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    console.log('✅ KIRIM BERHASIL:', resSend.data);
  } catch (error) {
    console.log('❌ Kirim Gagal:', error.response ? JSON.stringify(error.response.data, null, 2) : error.message);
  }
}

diagnoseV2();
