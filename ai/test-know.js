// /ai/test-know.js
require('dotenv').config();
const fs = require('fs');
const OpenAI = require('openai');
const config = require('./config/models');

const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: config.PROVIDER_BASE_URL,
});

async function callLLM(promptFile, message) {
  const prompt = fs.readFileSync(`./ai/prompts/${promptFile}`, 'utf8');
  const response = await client.chat.completions.create({
    model: config.LLM_MODEL,
    messages: [
      { role: 'system', content: prompt },
      { role: 'user', content: message }
    ],
    temperature: 0,
    max_tokens: 300,
  });
  return response.choices[0].message.content.trim();
}

async function runTests() {
  console.log(`\n--- Testing RECORD_SALE ---`);
  console.log(`I just sold two bags for 70k -> ${await callLLM('RECORD_SALE.prompt.md', 'I just sold two bags for 70k')}`);
  console.log(`I don sell 3 shoes for 45,000 -> ${await callLLM('RECORD_SALE.prompt.md', 'I don sell 3 shoes for 45,000')}`);

  console.log(`\n--- Testing RECORD_EXPENSE ---`);
  console.log(`I spent 5k on transport -> ${await callLLM('RECORD_EXPENSE.prompt.md', 'I spent 5k on transport today')}`);
  console.log(`I don spend 3,500 for packaging -> ${await callLLM('RECORD_EXPENSE.prompt.md', 'I don spend 3,500 for packaging')}`);

  console.log(`\n--- Testing RECORD_COST_UPDATE ---`);
  console.log(`I bought these shoes again at 34,000 -> ${await callLLM('RECORD_COST_UPDATE.prompt.md', 'I bought these shoes again at 34,000')}`);

  console.log(`\n--- Testing DAILY_REPORT ---`);
  console.log(`How market be today? -> ${await callLLM('DAILY_REPORT.prompt.md', 'How market be today?')}`);
  console.log(`Show me today's numbers -> ${await callLLM('DAILY_REPORT.prompt.md', "Show me today's numbers")}`);
  console.log(`Wetin dey happen today? -> ${await callLLM('DAILY_REPORT.prompt.md', 'Wetin dey happen today?')}`);

  console.log(`\n--- Testing STOCK_QUERY ---`);
  console.log(`How many heels remain? -> ${await callLLM('STOCK_QUERY.prompt.md', 'How many heels remain?')}`);
  console.log(`Wetin remain? -> ${await callLLM('STOCK_QUERY.prompt.md', 'Wetin remain?')}`);

  console.log(`\n--- Testing APPROVE_PRICE_CHANGE ---`);
  console.log(`Yes, update am -> ${await callLLM('APPROVE_PRICE_CHANGE.prompt.md', 'Yes, update am')}`);
  console.log(`Na so -> ${await callLLM('APPROVE_PRICE_CHANGE.prompt.md', 'Na so')}`);
}

runTests();