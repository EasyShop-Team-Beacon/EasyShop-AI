// /ai/test-master-flow.js
require('dotenv').config();
const fs = require('fs');
const OpenAI = require('openai');
const config = require('./config/models');
const { evaluateOffer } = require('./bargain-engine');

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
  return JSON.parse(response.choices[0].message.content.trim());
}

async function runMasterFlow() {
  console.log(`\n==============================================`);
  console.log(`   EASYSHOP MASTER FLOW - TIER 1 DEMO`);
  console.log(`==============================================\n`);

  // --- SCENARIO 1: LIST ---
  console.log(`\n--- SCENARIO 1: LIST ---`);
  const listMessage = "Designer heels, selling for 45k, cost 30k, I have 10 pairs";
  console.log(`[Seller]: "${listMessage}"`);
  
  const listData = await callLLM('LIST_PRODUCT.prompt.md', listMessage);
  console.log(`[AI Extracted]:`, listData);

  const readBack = `I heard: ${listData.product_name}, sell N${listData.selling_price}, cost N${listData.cost_price}, stock ${listData.quantity}. Correct? Reply Yes or No.`;
  console.log(`[M2 Read-back]: "${readBack}"`);

  const confirmMessage = "Na so";
  console.log(`\n[Seller]: "${confirmMessage}"`);
  const confirmResult = await callLLM('CONFIRM.prompt.md', confirmMessage);
  console.log(`[AI Confirmation]:`, confirmResult);
  
  if (confirmResult.intent === "CONFIRM") {
    console.log(`[✅ LIST RESULT]: Product saved to catalog.`);
  }

  // --- SCENARIO 2: SELL ---
  console.log(`\n\n--- SCENARIO 2: SELL ---`);
  console.log(`[Context]: Product listed at N45,000. Floor N32,000. Max counters: 2.`);
  
  // Buyer offers N30,000
  const buyerOffer1 = "I go give you 30k";
  console.log(`\n[Buyer]: "${buyerOffer1}"`);
  const offerResult1 = await callLLM('BUYER_OFFER.prompt.md', buyerOffer1);
  console.log(`[AI Offer Interpretation]:`, offerResult1);

  // Backend applies the rule
  const botResult1 = evaluateOffer(45000, 32000, offerResult1.amount_ngn, 0, 2);
  console.log(`[Bargain Engine]: ${botResult1.action} at N${botResult1.price}`);
  console.log(`[EasyShop M6]: "Best I can do is N${botResult1.price}. Do you want it?"`);

  // Buyer accepts
  const buyerAccept = "Na so";
  console.log(`\n[Buyer]: "${buyerAccept}"`);
  const acceptResult = await callLLM('BUYER_ACCEPT.prompt.md', buyerAccept);
  console.log(`[AI Accept Interpretation]:`, acceptResult);

  if (acceptResult.type === "accept") {
    console.log(`[✅ SELL RESULT]: Order created at N${botResult1.price}. Stock reserved.`);
  }

  // --- SCENARIO 3: KNOW (Margin Guard) ---
  console.log(`\n\n--- SCENARIO 3: KNOW (Margin Guard) ---`);
  console.log(`[Context]: Current selling price N45,000. Old cost N30,000. New cost N34,000.`);
  
  const costUpdate = "I bought these shoes again at 34,000";
  console.log(`\n[Seller]: "${costUpdate}"`);
  const costResult = await callLLM('RECORD_COST_UPDATE.prompt.md', costUpdate);
  console.log(`[AI Extracted]:`, costResult);

  // Simulate Backend Margin Guard calculation
  const oldMargin = Math.round(((45000 - 30000) / 45000) * 100);
  const newMargin = Math.round(((45000 - 34000) / 45000) * 100);
  const suggestedPrice = 48000;
  console.log(`[Backend Margin Guard]: Margin fell from ${oldMargin}% to ${newMargin}%. Suggesting N${suggestedPrice}.`);
  console.log(`[EasyShop M14]: "Your current selling price is N45,000. Estimated gross margin has fallen from ${oldMargin}% to ${newMargin}%. Would you like to update the price to N${suggestedPrice}?"`);

  const approveMessage = "Yes, update am";
  console.log(`\n[Seller]: "${approveMessage}"`);
  const approveResult = await callLLM('APPROVE_PRICE_CHANGE.prompt.md', approveMessage);
  console.log(`[AI Approval]:`, approveResult);

  if (approveResult.intent === "APPROVE_PRICE_CHANGE") {
    console.log(`[✅ KNOW RESULT]: Catalog price updated to N${suggestedPrice}. Margin protected.`);
  }

  // --- FINAL REPORT ---
  console.log(`\n\n--- SCENARIO 3b: DAILY_REPORT ---`);
  const reportQuery = "How market be today?";
  console.log(`[Seller]: "${reportQuery}"`);
  const reportResult = await callLLM('DAILY_REPORT.prompt.md', reportQuery);
  console.log(`[AI Classified]:`, reportResult);
  console.log(`[✅ REPORT]: Backend would generate M16 with today's numbers.`);

  console.log(`\n==============================================`);
  console.log(`   MASTER FLOW COMPLETE`);
  console.log(`==============================================\n`);
}

runMasterFlow();