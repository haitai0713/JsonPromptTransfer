import { GoogleGenAI, Type } from "@google/genai";
import { PromptJSON } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const fileToGenerativePart = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      const base64Data = base64String.split(',')[1];
      resolve(base64Data);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const analyzeImageToPrompt = async (file: File): Promise<PromptJSON> => {
  try {
    const base64Data = await fileToGenerativePart(file);

    // Calculate image aspect ratio to hint the model
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    await new Promise((resolve) => {
      img.onload = resolve;
      img.src = objectUrl;
    });
    const ratio = img.width / img.height;
    let aspectRatioString = "1:1";
    if (ratio > 1.2) aspectRatioString = "16:9";
    else if (ratio < 0.8) aspectRatioString = "9:16";
    else if (ratio > 1.1) aspectRatioString = "4:3";
    else if (ratio < 0.9) aspectRatioString = "3:4";

    const promptText = `
      Analyze the attached image and reverse-engineer it into a structured JSON for an image generation prompt (targeting Midjourney).
      
      Return a JSON object with:
      1. "prompt": A detailed descriptive prompt of the scene.
      2. "style": The artistic style (e.g., Cyberpunk, Oil Painting, Cinematic).
      3. "medium": The medium (e.g., Digital Art, Photography).
      4. "parameters": An object containing:
         - "aspect_ratio": Best fitting aspect ratio (e.g., "${aspectRatioString}").
         - "chaos": An estimated chaos value (0-100) representing the variability.
         - "stylize": An estimated stylize value (0-1000) representing artistic strength.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: file.type,
              data: base64Data
            }
          },
          {
            text: promptText
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            prompt: { type: Type.STRING },
            style: { type: Type.STRING },
            medium: { type: Type.STRING },
            parameters: {
              type: Type.OBJECT,
              properties: {
                aspect_ratio: { type: Type.STRING },
                chaos: { type: Type.NUMBER },
                stylize: { type: Type.NUMBER },
              }
            }
          },
          required: ["prompt", "style", "medium", "parameters"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as PromptJSON;
    } else {
      throw new Error("No response text generated");
    }
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};