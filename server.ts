import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini client if API key is present
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
} else {
  console.warn("Warning: GEMINI_API_KEY is not set in environment variables.");
}

// 1. API: Deep Explanation of a Proverb
app.post("/api/explain", async (req, res) => {
  try {
    const { proverb, translation } = req.body;
    if (!proverb) {
      return res.status(400).json({ error: "Proverb is required" });
    }

    if (!ai) {
      return res.status(503).json({
        error: "Gemini API client is not configured. Please add GEMINI_API_KEY in Settings > Secrets.",
      });
    }

    const prompt = `Wannan wani zancen hikima (karin magana) ne na kasar Hausa:
Proverb: "${proverb}"
Translation: "${translation || ""}"

Yi bayani mai zurfi da kyau game da wannan zancen hikima. Bayanin ya kasance kashi biyu:
1. Bayani da Hausa (Falsafa, muhimmanci ga rayuwa, da yadda ake amfani da shi).
2. Bayani da Turanci (Philosophy, cultural context, and practical life application).

Format the output neatly with sections, clear paragraphs, and deep philosophical insight. Show how it applies to modern relationships, integrity, and patience. Keep it elegant, inspiring, and culturally rich.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    res.json({ explanation: response.text });
  } catch (error: any) {
    console.error("Error explaining proverb:", error);
    res.status(500).json({ error: error.message || "Failed to generate explanation" });
  }
});

// 2. API: Generate New Hausa Words of Wisdom
app.post("/api/generate", async (req, res) => {
  try {
    const { topic } = req.body;
    
    if (!ai) {
      return res.status(503).json({
        error: "Gemini API client is not configured. Please add GEMINI_API_KEY in Secrets.",
      });
    }

    const prompt = `Generate a beautiful, original, or classic Hausa Words of Wisdom / Proverbs (Zancen Hikima / Karin Magana) based on the topic: "${topic || "Rayuwa (Life)"}".

You must return a JSON object matching this schema:
{
  "proverb": "The proverb in Hausa",
  "translation": "An elegant, literal and philosophical translation in English",
  "reflection": "A short, beautiful reflection or meaning (1-2 sentences) explaining its significance.",
  "category": "One of: 'Gaskiya & Amana' (Truth & Trust), 'Hakuri & Zaman Lafiya' (Patience & Peace), 'Zununci & Kauna' (Family & Love), or 'Rayuwa & Hikima' (Life & Wisdom)"
}

Ensure the Hausa proverb is grammatically correct, highly poetic, and full of authentic Hausa cultural depth (Zancen Hikima).`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            proverb: { type: Type.STRING },
            translation: { type: Type.STRING },
            reflection: { type: Type.STRING },
            category: { type: Type.STRING },
          },
          required: ["proverb", "translation", "reflection", "category"],
        },
      },
    });

    const data = JSON.parse(response.text || "{}");
    res.json(data);
  } catch (error: any) {
    console.error("Error generating proverb:", error);
    res.status(500).json({ error: error.message || "Failed to generate proverb" });
  }
});

// 3. API: Text to Speech for Hausa Proverbs (AUDIO)
app.post("/api/tts", async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) {
      return res.status(400).json({ error: "Text is required" });
    }

    if (!ai) {
      return res.status(503).json({
        error: "Gemini API client is not configured.",
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text: `Karanta wannan zancen hikima a hankali da kyau: "${text}"` }] }],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: "Kore" },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      res.json({ audio: base64Audio });
    } else {
      res.status(500).json({ error: "No audio data returned from model" });
    }
  } catch (error: any) {
    console.error("Error generating TTS:", error);
    res.status(500).json({ error: error.message || "Failed to generate audio" });
  }
});

// Vite or Static Assets serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
