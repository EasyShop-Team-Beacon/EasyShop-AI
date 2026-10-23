// /ai/test-confirm.js
require('dotenv').config();
const fs = require('fs');
const OpenAI = require('openai');
const config = require('./config/models');

const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: config.PROVIDER_BASE_URL,
});

// Load the prompt file
const promptTemplate = fs.readFileSync('./ai/prompts/CONFIRM.prompt.md', 'utf8');

async function testConfirm() {
  // We will test multiple messages to ensure the model is robust
  const testMessages = [
    "Yes", 
    "Na so", 
    "E correct", 
    "No be so", 
    "How market be today?"
  ];

  console.log(`\n--- Testing CONFIRM Intent ---`);

  for (const testMessage of testMessages) {
    console.log(`\nInput: "${testMessage}"`);
    
    try {
      const response = await client.chat.completions.create({
        model: config.LLM_MODEL,
        messages: [
          { role: 'system', content: promptTemplate },
          { role: 'user', content: testMessage }
        ],
        temperature: 0,
        max_tokens: 100,
      });
      
      const rawOutput = response.choices[0].message.content.trim();
      
      // We expect a JSON string like {"intent": "CONFIRM"}
      let status = "❌ FAILED";
      if (rawOutput.includes('"CONFIRM"')) status = "✅ CONFIRM";
      if (rawOutput.includes('"UNKNOWN"')) status = "✅ UNKNOWN";

      console.log(`Raw Output: ${rawOutput}`);
      console.log(`Classification: ${status}`);
      
    } catch (error) {
      console.error(`Error:`, error.message);
    }
  }
}

testConfirm();