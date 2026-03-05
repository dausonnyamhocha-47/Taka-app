import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function analyzeWaste(description: string, photoBase64?: string) {
  try {
    const parts: any[] = [{ text: `Analyze this waste report from Dar es Salaam. 
    Description: ${description}
    
    Provide a JSON response with:
    1. suggestedWasteType: (Plastic, Organic, Metal, Mixed, or Other)
    2. suggestedSeverity: (Chini, Wastani, or Kubwa)
    3. cleanupTip: A short tip in Swahili and English on how to handle this safely.
    4. healthRisk: A brief mention of potential health risks.` }];

    if (photoBase64) {
      const base64Data = photoBase64.split(',')[1];
      parts.push({
        inlineData: {
          data: base64Data,
          mimeType: "image/jpeg"
        }
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ parts }],
      config: {
        responseMimeType: "application/json",
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Gemini analysis failed:", error);
    return null;
  }
}
