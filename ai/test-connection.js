// /ai/test-connection.js
require('dotenv').config(); // Loads GROQ_API_KEY from .env
const fs = require('fs');
const OpenAI = require('openai');
const config = require('./config/models'); // Imports ONLY from your config file

// Initialize the client using the Base URL from your config
const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: config.PROVIDER_BASE_URL, 
});

async function testLLM() {
  console.log('\n--- Testing LLM (Text) ---');
  console.log(`Model: ${config.LLM_MODEL}`);
  const start = Date.now();
  
  try {
    const response = await client.chat.completions.create({
      model: config.LLM_MODEL,
      messages: [{ role: 'user', content: 'Say "Groq is working" in exactly 3 words.' }],
      max_tokens: 10,
    });
    const latency = Date.now() - start;
    console.log(`Latency: ${latency}ms`);
    console.log(`Response: ${response.choices[0].message.content}`);
    console.log(`Status: SUCCESS`);
  } catch (error) {
    console.error(`Status: FAILED`);
    console.error(`Error:`, error.message);
  }
}

async function testSTT() {
  console.log('\n--- Testing STT (Audio) ---');
  console.log(`Model: ${config.STT_MODEL}`);
  
  // Check if the test file exists
  const audioPath = 'ai/test-assets/test-audio.ogg'; 
  if (!fs.existsSync(audioPath)) {
    console.error(`Status: SKIPPED (File not found: ${audioPath})`);
    console.log('Please record a 5-10s audio file and save it to /ai/test-assets/');
    return;
  }

  const start = Date.now();
  try {
    const response = await client.audio.transcriptions.create({
      file: fs.createReadStream(audioPath),
      model: config.STT_MODEL,
    });
    const latency = Date.now() - start;
    console.log(`Latency: ${latency}ms`);
    console.log(`Transcript: "${response.text}"`);
    console.log(`Status: SUCCESS`);
  } catch (error) {
    console.error(`Status: FAILED`);
    console.error(`Error:`, error.message);
  }
}

// Run both tests
(async () => {
  await testLLM();
  await testSTT();
})();