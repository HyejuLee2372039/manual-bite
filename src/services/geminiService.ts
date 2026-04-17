import { GoogleGenAI } from "@google/genai";
import { Cafe } from "../types";

// Initialize Gemini on the client side as per skill instructions
console.log("Gemini Service initialized. Version: 1.0.2");
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function searchCafesWithMaps(query: string, location?: { lat: number, lng: number }) {
  console.log("AI Search initiated for:", query);
  
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "") {
    console.error("CRITICAL: GEMINI_API_KEY is missing in this build!");
    return { cafes: [], narrative: "비상!! 바나나 키(API Key)가 설정되지 않았어! Vercel 설정을 확인해줘! (KE POOPAYE!)" };
  }

  // 1st Attempt: With Google Maps Tool
  try {
    const locationContext = (location && typeof location.lat === 'number') 
      ? `Search near latitude ${location.lat}, longitude ${location.lng}.` 
      : "Search in Seoul area.";

    const prompt = `Search for cafes based on this query: "${query}". 
    ${locationContext}
    Provide top 5 cafes in JSON format:
    {
      "cafes": [
        {
          "name": "Cafe Name",
          "address": "Full Address",
          "aiSummary": "One line summary",
          "estimatedScores": { "noise": 1-3, "dessert": 1-3, "drink": 1-3, "outlets": 1-3, "seats": 1-3 }
        }
      ],
      "narrative": "A funny Minion style comment about these results."
    }
    Return ONLY valid JSON.`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        tools: [{ googleMaps: {} }],
        responseMimeType: "application/json"
      }
    });

    const text = response.text;
    if (!text) throw new Error("AI response was empty.");
    return JSON.parse(text.match(/\{[\s\S]*\}/)?.[0] || text);

  } catch (error: any) {
    console.warn("Maps tool failed, attempting baseline generation...", error);
    
    // 2nd Attempt: Baseline Fallback (WITHOUT Google Maps tool)
    // Sometimes personal API keys lack the necessary permissions for the Maps tool
    try {
      const fallbackResponse = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `I need a list of cafes for the query: "${query}". I am near Seoul. 
        Provide 3-5 famous cafes in this format: 
        { "cafes": [...same structure as before...], "narrative": "Maps tool failed, so here is what I know!" }
        Return JSON.`,
        config: { responseMimeType: "application/json" }
      });
      return JSON.parse(fallbackResponse.text);
    } catch (fallbackError: any) {
      console.error("CRITICAL: Both attempts failed.", fallbackError);
      return { 
        cafes: [], 
        narrative: `바나나!! 오류 발생: ${fallbackError.message || "Unknown error"}. 
        API 키가 유효한지, 혹은 할당량이 끝났는지 확인해봐!` 
      };
    }
  }
}

export async function analyzeCafeForRegistration(cafeName: string, address: string) {
  try {
    const prompt = `Analyze this cafe: "${cafeName}" at "${address}". 
    1. Verify if it exists on Google Maps.
    2. Provide a one-line summary (max 30 chars) of its study environment.
    3. Estimate initial scores (1-3) for: noise, outlets, seats, wifi, stayTime, dessert, drink.
    Return the result strictly in JSON format with the following structure:
    {
      "exists": boolean,
      "aiSummary": string,
      "scores": {
        "noise": number,
        "outlets": number,
        "seats": number,
        "wifi": number,
        "stayTime": number,
        "dessert": number,
        "drink": number
      }
    }`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        tools: [{ googleMaps: {} }],
        responseMimeType: "application/json"
      }
    });

    const text = response.text;
    if (!text) throw new Error("Empty response");

    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return { 
      exists: false, 
      aiSummary: "정보를 불러올 수 없습니다.", 
      scores: { noise: 2, outlets: 2, seats: 2, wifi: 2, stayTime: 2, dessert: 2, drink: 2 } 
    };
  }
}
