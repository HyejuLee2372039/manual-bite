import { GoogleGenAI } from "@google/genai";
import { Cafe } from "../types";

// Initialize Gemini on the client side as per skill instructions
console.log("Gemini Service initialized. Version: 1.0.2");
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function searchCafesWithMaps(query: string, location?: { lat: number, lng: number }) {
  console.log("AI Search (Backend Proxy) initiated for:", query);
  
  try {
    const locationContext = (location && typeof location.lat === 'number') 
      ? `Search near latitude ${location.lat}, longitude ${location.lng}.` 
      : "Search in Seoul area.";

    const response = await fetch("/api/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, locationContext })
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error || "Server failed");
    }

    return await response.json();
  } catch (error: any) {
    console.error("Backend Proxy Error:", error);
    let errorMsg = "바나나!! 서버 오류가 발생했어!";
    
    if (error.message?.includes("429")) {
      errorMsg = "바나나!! 할당량이 부족해! 잠시 후에 다시 해줘. (Quota Exceeded)";
    } else if (error.message?.includes("403")) {
      errorMsg = "비상!! 권한 설정에 문제가 있어! Vercel 설정을 체크해줘. (Auth Error)";
    }

    return { cafes: [], narrative: errorMsg };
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
