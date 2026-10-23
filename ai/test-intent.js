// /ai/test-intent.js
require('dotenv').config();
const fs = require('fs');
const OpenAI = require('openai');
const config = require('./config/models');
const fallback = require('./fallback'); // Import fallback

const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: config.PROVIDER_BASE_URL,
});

async function testListProduct() {
  const testMessage = "Designer heels dey sell for 45k cost 30k I get 10 pairs";
  console.log(`\n--- Testing LIST_PRODUCT ---`);
  console.log(`Input: "${testMessage}"`);

  // SIMULATE 429 OR PROVIDER DOWN
  const SIMULATE_MODEL_DOWN = false; // <--- CHANGED TO FALSE

  if (SIMULATE_MODEL_DOWN) {
    console.log(`[WARNING] Model unavailable. Using rule-based fallback...`);
    const fallbackResult = fallback.extractListProduct(testMessage);
    console.log(`Fallback Output:`, fallbackResult);
    return;
  }

  // Normal LLM Path
  try {
    const promptTemplate = fs.readFileSync('./ai/prompts/LIST_PRODUCT.prompt.md', 'utf8');
    const response = await client.chat.completions.create({
      model: config.LLM_MODEL,
      messages: [
        { role: 'system', content: promptTemplate },
        { role: 'user', content: testMessage }
      ],
      temperature: 0,
      max_tokens: 150,
    });
    
    const rawOutput = response.choices[0].message.content;
    console.log(`Raw Output: ${rawOutput}`);
    
    // Verify JSON
    const parsed = JSON.parse(rawOutput);
    console.log(`Status: SUCCESS (LLM)`);
    console.log(`Extracted:`, parsed); // Added this line to see the output clearly
  } catch (error) {
    console.error(`Error:`, error.message);
    console.log(`[WARNING] Falling back to rules...`);
    console.log(fallback.extractListProduct(testMessage));
  }
}

testListProduct();