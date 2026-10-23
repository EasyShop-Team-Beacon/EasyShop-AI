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
const floorPrompt = fs.readFileSync('./ai/prompts/SET_FLOOR_PRICE.prompt.md', 'utf8');

async function callLLM(prompt, message) {
  const response = await client.chat.completions.create({
    model: config.LLM_MODEL,
    messages: [
      { role: 'system', content: prompt },
      { role: 'user', content: message }
    ],
    temperature: 0,
    max_tokens: 150,
  });
  return response.choices[0].message.content.trim();
}

async function runTests() {
  console.log(`\n--- Testing BUYER_OFFER ---`);
  const offers = ["I'll give you 30,000", "I go give you 30k", "Can you do 32,000?", "30k or 32k", "Is this still available?"];
  for (const msg of offers) {
    console.log(`Input: "${msg}" -> ${await callLLM(offerPrompt, msg)}`);
  }

  console.log(`\n--- Testing BUYER_ACCEPT ---`);
  const accepts = ["Yes", "I accept", "Na so", "No, I want 25k", "What is the delivery fee?"];
  for (const msg of accepts) {
    console.log(`Input: "${msg}" -> ${await callLLM(acceptPrompt, msg)}`);
  }

  console.log(`\n--- Testing SET_FLOOR_PRICE ---`);
  const floors = [
    "Lowest price for the heels na 32k",
    "For the bag, my last price na 30,000",
    "Set my lowest for the shoes to 32,000",
    "No bargain for the heels",
    "Lowest price na 25k"
  ];
  for (const msg of floors) {
    console.log(`Input: "${msg}" -> ${await callLLM(floorPrompt, msg)}`);
  }
}

runTests();