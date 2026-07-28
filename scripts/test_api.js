const { createOpenAI } = require('@ai-sdk/openai');
const { generateText } = require('ai');
const path = require('path');

async function testAPI() {
  const apiKey = process.env.OPENROUTER_API_KEY;
  console.log("Using API Key:", apiKey ? apiKey.substring(0, 15) + "..." : "undefined");
  
  const openrouter = createOpenAI({
    baseURL: 'https://openrouter.ai/api/v1',
    apiKey: apiKey || '',
  });

  try {
    const { text } = await generateText({
      model: openrouter('anthropic/claude-sonnet-4.5'),
      prompt: 'Hello! Respond with "API Success" if you receive this.',
    });
    console.log("Response:", text);
  } catch (e) {
    console.error("API Error details:", e);
  }
}

testAPI();
