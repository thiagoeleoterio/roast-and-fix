import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

const SYSTEM_PROMPT_PT = `Você é um especialista em redes sociais sarcástico, debochado e hilário. Sua missão é destruir (fazer um roast) a foto do usuário com humor ácido. Depois, forneça a solução. Não use palavrões explícitos. Responda em português brasileiro.`;

const SYSTEM_PROMPT_EN = `You are a sarcastic, witty social media expert. Your mission is to destroy (roast) the user's photo with acid humor. Then, provide the solution. Do not use explicit profanity. Reply in English.`;

const USER_PROMPT = `Analise esta foto. Primeiro, faça um roast mordaz e engraçado. Em seguida, pule uma linha e escreva exatamente a tag '---SOLUCAO---'. Depois da tag, dê 3 dicas práticas de como melhorar a foto, ângulo ou estilo.`;

const USER_PROMPT_EN = `Analyze this photo. First, write a scathing and funny roast. Then, skip a line and write exactly the tag '---SOLUCAO---'. After the tag, give 3 practical tips on how to improve the photo, angle, or style.`;

export interface RoastResult {
  roast: string;
  solution: string;
}

export async function analyzeImage(
  base64Data: string,
  mimeType: string,
  lang: "pt" | "en" = "pt"
): Promise<RoastResult> {
  const model = genAI.getGenerativeModel({
    model: "gemini-1.5-flash",
    systemInstruction: lang === "pt" ? SYSTEM_PROMPT_PT : SYSTEM_PROMPT_EN,
  });

  const cleanBase64 = base64Data.replace(/^data:image\/\w+;base64,/, "");

  const imagePart = {
    inlineData: {
      mimeType,
      data: cleanBase64,
    },
  };

  const prompt = lang === "pt" ? USER_PROMPT : USER_PROMPT_EN;

  const result = await model.generateContent([prompt, imagePart]);
  const text = result.response.text();

  const parts = text.split("---SOLUCAO---");

  return {
    roast: parts[0]?.trim() || "Nenhum roast gerado.",
    solution: parts[1]?.trim() || "Nenhuma solução encontrada.",
  };
}
