// /ai/test-flow.js
require('dotenv').config();
const fs = require('fs');
const OpenAI = require('openai');
const config = require('./config/models');

const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: config.PROVIDER_BASE_URL,
});

// Load prompts
const listPrompt = fs.readFileSync('./ai/prompts/LIST_PRODUCT.prompt.md', 'utf8');
const confirmPrompt = fs.readFileSync('./ai/prompts/CONFIRM.prompt.md', 'utf8');

// The M2 Read-back Template (from PRD 10.8)
function generateM2(data) {
  const name = data.product_name || "your item";
  const price = data.selling_price ? `N${data.selling_price.toLocaleString()}` : "no price";
  const cost = data.cost_price ? `N${data.cost_price.toLocaleString()}` : "no cost";
  const qty = data.quantity || "no quantity";
  
  // English version
  return `I heard: ${name}, sell ${price}, cost ${cost}, stock ${qty}. Correct? Reply Yes or No.`;
}

async function runFlow() {
  console.log(`\n========== SCENARIO 1: LIST FLOW ==========\n`);

  // --- TURN 1: User sends a listing ---
  const userMessage = "Designer heels, selling for 45k, cost 30k, I have 10 pairs";
  console.log(`[Seller]: "${userMessage}"`);
  
  // 1. AI extracts entities (LIST_PRODUCT)
  const extractResponse = await client.chat.completions.create({
    model: config.LLM_MODEL,
    messages: [
      { role: 'system', content: listPrompt },
      { role: 'user', content: userMessage }
    ],
    temperature: 0,
    max_tokens: 150,
  });
  
  const extractedData = JSON.parse(extractResponse.choices[0].message.content);
  console.log(`[AI Extracted]:`, extractedData);

  // 2. System sends M2 Read-back
  const readBack = generateM2(extractedData);
  console.log(`\n[EasyShop M2]: "${readBack}"\n`);

  // --- TURN 2: User confirms ---
  const userConfirm = "Na so";
  console.log(`[Seller]: "${userConfirm}"`);

  // 3. AI classifies the confirmation
  const confirmResponse = await client.chat.completions.create({
    model: config.LLM_MODEL,
    messages: [
      { role: 'system', content: confirmPrompt },
      { role: 'user', content: userConfirm }
    ],
    temperature: 0,
    max_tokens: 100,
  });

  const confirmation = JSON.parse(confirmResponse.choices[0].message.content);
  console.log(`[AI Confirmation]:`, confirmation);

  // 4. Check if we should save
  if (confirmation.intent === "CONFIRM") {
    console.log(`\n✅ SUCCESS: Seller confirmed. The record is saved.`);
  } else {
    console.log(`\n❌ FAILED: Seller did not confirm. Record not saved.`);
  }
}

runFlow();