import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());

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
