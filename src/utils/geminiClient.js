import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
dotenv.config();

const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Centralized model name - change here to update everywhere
export const MODEL_NAME = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

export function getModel(modelName = MODEL_NAME) {
  return genAI.models;
}

export { genAI };
