// /ai/test-bargain.js
require('dotenv').config();
const fs = require('fs');
const OpenAI = require('openai');
const config = require('./config/models');

const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: config.PROVIDER_BASE_URL,
});

const offerPrompt = fs.readFileSync('./ai/prompts/BUYER_OFFER.prompt.md', 'utf8');
const acceptPrompt = fs.readFileSync('./ai/prompts/BUYER_ACCEPT.prompt.md', 'utf8');

async function testOffer(message) {
  const response = await client.chat.completions.create({
    model: config.LLM_MODEL,
    messages: [
      { role: 'system', content: offerPrompt },
      { role: 'user', content: message }
    ],
    temperature: 0,
    max_tokens: 150,
  });
  return response.choices[0].message.content.trim();
}

async function testAccept(message) {
  const response = await client.chat.completions.create({
    model: config.LLM_MODEL,
    messages: [
      { role: 'system', content: acceptPrompt },
      { role: 'user', content: message }
    ],
    temperature: 0,
    max_tokens: 150,
  });
  return response.choices[0].message.content.trim();
}

async function runTests() {
  console.log(`\n--- Testing BUYER_OFFER ---`);
  const offers = [
    "I'll give you 30,000",
    "I go give you 30k",
    "Can you do 32,000?",
    "30k or 32k",
    "Is this still available?"
  ];
  for (const msg of offers) {
    const result = await testOffer(msg);
    console.log(`Input: "${msg}" -> ${result}`);
  }

  console.log(`\n--- Testing BUYER_ACCEPT ---`);
  const accepts = [
    "Yes",
    "I accept",
    "Na so",
    "No, I want 25k",
    "What is the delivery fee?"
  ];
  for (const msg of accepts) {
    const result = await testAccept(msg);
    console.log(`Input: "${msg}" -> ${result}`);
  }
}

runTests();