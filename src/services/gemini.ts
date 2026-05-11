import { GoogleGenAI, Type } from "@google/genai";

// Helper to get Gemini instance
const getGemini = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
};

export interface SafetyAnalysis {
  isSafe: boolean;
  isToxic: boolean;
  reason?: string;
  censoredText?: string;
}

export const analyzeContent = async (text: string, imagesBase64: string[] = [], audioBase64?: string): Promise<SafetyAnalysis> => {
  const ai = getGemini();
  if (!ai) {
    console.warn("Gemini API Key is missing. Safety check bypassed for local development.");
    return { isSafe: true, isToxic: false };
  }

  try {
    const model = "gemini-3-flash-preview";

    const prompt = `
      Analyze the provided text, images, and audio for safety and toxicity.
      
      CRITERIA FOR UNSAFE (isSafe: false):
      - Explicit nudity or sexual content.
      - Graphic gore, extreme blood, or realistic violence (cinematic/cartoon action is OK).
      - Promotion of terrorism or extremist ideologies.
      - Severe harassment or hate speech.
      
      CRITERIA FOR TOXIC (isToxic: true):
      - Abusive language, insults, or offensive gestures.
      - Mild harassment or bullying.
      - Inappropriate sexual innuendo (not explicit).
      
      TEXT TO ANALYZE: "${text}"
      
      Respond with a JSON object.
    `;

    const parts: any[] = [{ text: prompt }];

    imagesBase64.forEach(imageBase64 => {
      const base64Data = imageBase64.split(',')[1] || imageBase64;
      parts.push({
        inlineData: {
          mimeType: "image/jpeg",
          data: base64Data
        }
      });
    });

    if (audioBase64) {
      const base64Data = audioBase64.split(',')[1] || audioBase64;
      parts.push({
        inlineData: {
          mimeType: "audio/mpeg",
          data: base64Data
        }
      });
    }

    const response = await ai.models.generateContent({
      model: model,
      contents: [{ parts }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isSafe: { type: Type.BOOLEAN },
            isToxic: { type: Type.BOOLEAN },
            reason: { type: Type.STRING }
          },
          required: ["isSafe", "isToxic"]
        }
      }
    });

    const analysis = JSON.parse(response.text);
    return {
      isSafe: analysis.isSafe,
      isToxic: analysis.isToxic,
      reason: analysis.reason
    };

  } catch (error: any) {
    console.error("Safety analysis failed:", error);
    return { isSafe: true, isToxic: false };
  }
};

export interface CensorshipResult {
  censoredText: string;
  isToxic: boolean;
}

export const censorTextAI = async (text: string): Promise<CensorshipResult> => {
  const ai = getGemini();
  if (!ai || !text) {
    return { censoredText: text, isToxic: false };
  }

  try {
    const model = "gemini-3-flash-preview";
    const prompt = `
      You are a content moderator. Analyze the text for toxic, abusive, or inappropriate content in any language.
      
      TASK:
      1. Identify toxic/inappropriate words.
      2. Replace them with stars (*) matching the word length.
      3. Preserve safe words and structure.
      
      TEXT: "${text}"
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            censoredText: { type: Type.STRING },
            isToxic: { type: Type.BOOLEAN }
          },
          required: ["censoredText", "isToxic"]
        }
      }
    });

    const data = JSON.parse(response.text);
    return {
      censoredText: data.censoredText || text,
      isToxic: data.isToxic || false
    };
  } catch (error) {
    console.error("AI Censorship failed:", error);
    return { censoredText: text, isToxic: false };
  }
};

export const analyzeTrends = async (posts: any[]): Promise<any[]> => {
  // Return empty array by default to avoid dummy data
  return [];
};
