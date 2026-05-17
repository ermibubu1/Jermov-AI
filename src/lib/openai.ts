import OpenAI from "openai";

export function hasOpenAI() {
  const key = process.env.OPENAI_API_KEY?.trim();
  return Boolean(key && key.length > 10 && !key.startsWith("sk-your"));
}

export function getOpenAIClient() {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is not configured");
  }
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

export function getModel() {
  return process.env.OPENAI_MODEL || "gpt-4o-mini";
}
