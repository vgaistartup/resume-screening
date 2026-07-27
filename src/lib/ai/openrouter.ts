import { createOpenAI } from '@ai-sdk/openai';

export const openrouter = createOpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY || '',
  headers: {
    'HTTP-Referer': 'https://oraclescreen.com',
    'X-Title': 'OracleScreen',
  },
});

export function getExtractModel() {
  const modelId = process.env.MODEL_EXTRACT || 'anthropic/claude-3.5-haiku';
  return openrouter(modelId);
}

export function getScoreModel() {
  const modelId = process.env.MODEL_SCORE || 'anthropic/claude-sonnet-4.5';
  return openrouter(modelId);
}
