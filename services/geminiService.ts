
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getTowerLore(tierName: string, score: number): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are the mystical observer of a cursed infinite tower. The player is currently in the tier: ${tierName}, at a height of ${score}. Give a very short, cryptic, and atmospheric 1-sentence message to the player.`,
      config: {
        temperature: 0.9,
        topP: 1,
      },
    });
    return response.text || "The tower's whispers are silent for now...";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Something ancient stirs in the dark...";
  }
}
