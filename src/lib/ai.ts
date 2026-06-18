import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { generateText } from "ai";
import { ZOOU_SYSTEM_PROMPT } from "./prompts";

const google = createGoogleGenerativeAI({
  apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
});

export async function generateZoou(userPrompt: string): Promise<string> {
  const { text } = await generateText({
    model: google("gemini-2.5-flash"),
    system: ZOOU_SYSTEM_PROMPT,
    prompt: userPrompt,
    maxOutputTokens: 700,
    temperature: 0.95,
    topP: 0.9,
  });

  return text.trim();
}
