const axios = require('axios');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function testHelloWorld() {
  const url = `https://graph.facebook.com/${process.env.GRAPH_VERSION}/${process.env.PHONE_NUMBER_ID}/messages`;
  const token = process.env.WHATSAPP_TOKEN;

  console.log(`URL: https://graph.facebook.com/${process.env.GRAPH_VERSION}/${process.env.PHONE_NUMBER_ID}/messages`);
  
  try {
    const response = await axios.post(url, {
      messaging_product: "whatsapp",
      to: "6285218443945",
      type: "template",
      template: {
        name: "hello_world",
        language: { code: "en_US" }
      }
    }, {
      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
    });

    console.log('HTTP Status:', response.status);
    console.log('Response Data:', JSON.stringify(response.data, null, 2));
  } catch (error) {
    console.log('HTTP Status:', error.response ? error.response.status : 'ERR');
    console.log('Error Data:', JSON.stringify(error.response ? error.response.data : error.message, null, 2));
  }
}

testHelloWorld();
