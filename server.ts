import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
import pdfParse from "pdf-parse";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "15mb" }));

// Gemini Backend Handler
app.post("/api/search", async (req, res) => {
  const { query, locationContext } = req.body;
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: "Backend API Key missing" });
  }

  const genAI = new GoogleGenAI(apiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

  try {
    const prompt = `Act as Cafe Expert Minion. Search for cafes related to: "${query}". 
    ${locationContext}
    Provide top 3-5 cafes in South Korea.
    Return strictly in JSON:
    {
      "cafes": [
        {
          "name": "Cafe Name",
          "address": "Address or area description",
          "aiSummary": "Minion style summary",
          "estimatedScores": { "noise": 1-3, "dessert": 1-3, "drink": 1-3, "outlets": 1-3, "seats": 1-3 }
        }
      ],
      "narrative": "A funny Minion comment."
    }`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const jsonStr = text.match(/\{[\s\S]*\}/)?.[0] || text;
    res.json(JSON.parse(jsonStr));
  } catch (error: any) {
    console.error("Backend Gemini Error:", error);
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/manual-bite", async (req, res) => {
  const { fileName, mimeType, dataUrl } = req.body as {
    fileName?: string;
    mimeType?: string;
    dataUrl?: string;
  };
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: "Backend API Key missing" });
  }

  if (!mimeType || !dataUrl) {
    return res.status(400).json({ error: "Missing file payload" });
  }

  const ai = new GoogleGenAI(apiKey);
  const prompt = `You are Manual Bite, an assistant that extracts the most important info from product manuals or datasheets.
Return STRICT JSON and nothing else. Use clear Korean.
If the file is a datasheet, be as detailed as possible: component type, key specs, electrical/mechanical/thermal limits, recommended conditions, pinout/terminals, safety/handling, and usage notes. Include actual numeric values when present, and add short explanations for each value.
JSON shape:
{
  "productName": "string",
  "summary": "string",
  "checklist": ["string"],
  "warnings": ["string"],
  "template": "string",
  "visualHints": ["string"],
  "specs": ["string"],
  "specsDetailed": ["string"],
  "usage": ["string"],
  "maintenance": ["string"],
  "troubleshooting": ["string"],
  "detailedNotes": ["string"],
  "circuitType": "string",
  "circuitSummary": "string",
  "circuitHowItWorks": ["string"]
}
Rules:
- checklist: 3-6 actionable steps
- warnings: 2-5 items, focus on safety and critical mistakes
- template: one of ["가전", "전자기기", "주방", "가구", "기타"]
- visualHints: 2-3 short icon captions
- specs: short bullets
- specsDetailed: include numeric value + meaning in each bullet (ex: "동작전압: 3.3V (레귤레이터 필요)")
- usage/maintenance/troubleshooting/detailedNotes: include all important details, prioritize precision
- circuitType: one of ["voltage divider", "led driver", "op-amp", "sensor", "power", "generic"]
- circuitSummary: 1-2 sentences
- circuitHowItWorks: 2-4 bullets explaining the flow`;

  try {
    let contents: any[] = [];
    if (mimeType === "application/pdf") {
      const base64 = dataUrl.split(",")[1] || "";
      const buffer = Buffer.from(base64, "base64");
      const pdfText = (await pdfParse(buffer)).text?.slice(0, 12000) || "";
      contents = [{ role: "user", parts: [{ text: `${prompt}\n\n파일명: ${fileName || "PDF"}\n내용:\n${pdfText}` }] }];
    } else {
      const base64 = dataUrl.split(",")[1] || "";
      contents = [
        {
          role: "user",
          parts: [
            { text: `${prompt}\n\n파일명: ${fileName || "이미지"}` },
            { inlineData: { data: base64, mimeType } },
          ],
        },
      ];
    }

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents,
      config: { responseMimeType: "application/json" },
    });

    const text = response.text || "";
    const jsonStr = text.match(/\{[\s\S]*\}/)?.[0] || text;
    res.json(JSON.parse(jsonStr));
  } catch (error: any) {
    console.error("Manual Bite Error:", error);
    res.status(500).json({ error: error.message || "Manual Bite failed" });
  }
});

// Middleware for production/dev
if (process.env.NODE_ENV === "production") {
  const distPath = path.join(process.cwd(), "dist");
  app.use(express.static(distPath));
  app.get("*", (req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });
} else {
  // In dev, Vite handles the frontend - AI Studio uses a unified runner usually
  // but we can set up vite as middleware for a true full-stack feel
  const { createServer: createViteServer } = await import("vite");
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: "spa",
  });
  app.use(vite.middlewares);
}

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running at http://0.0.0.0:${PORT}`);
});
