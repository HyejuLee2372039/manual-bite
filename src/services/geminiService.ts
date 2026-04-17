import { GoogleGenAI } from "@google/genai";
import { Cafe } from "../types";

// Initialize Gemini on the client side as per skill instructions
console.log("Gemini Service initialized. Version: 1.0.2");
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function searchCafesWithMaps(query: string, location?: { lat: number, lng: number }) {
  console.log("AI Search initiated for:", query);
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
    console.log("AI Raw response length:", text?.length);
    
    if (!text) throw new Error("AI response was empty.");

    // Robust JSON extractions
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const jsonToParse = jsonMatch ? jsonMatch[0] : text;
    
    return JSON.parse(jsonToParse);
  } catch (error: any) {
    console.error("SDK Gemini Search Error:", error);
    // If it's the SDK itself failing (e.g. auth/key), log it clearly
    if (error.message?.includes("API key")) {
      console.warn("API KEY ISSUE DETECTED");
    }
    return { cafes: [], narrative: "바나나!! 오류가 발생했어! 나중에 다시 해봐! (POOPAYE!)" };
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
