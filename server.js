import express from "express";
import cors from "cors";
import { GoogleGenerativeAI } from "@google/generative-ai";

const app = express();
app.use(cors());
app.use(express.json());

const genAI = new GoogleGenerativeAI("YOUR_API_KEY_HERE");

app.post("/ai", async (req, res) => {
  try {
    const { medName } = req.body;

    console.log("👉 Request:", medName);

    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
    });

    const result = await model.generateContent(
      `Explain ${medName} medicine in simple words (uses, timing, precautions)`
    );

    // ✅ ULTRA SAFE RESPONSE PARSING
    let text = "";

    if (result?.response?.candidates?.length > 0) {
      text =
        result.response.candidates[0]?.content?.parts
          ?.map((p) => p.text)
          .join(" ") || "";
    }

    // fallback if empty
    if (!text || text.trim() === "") {
      text = "⚠️ AI returned empty response. Try again.";
    }

    console.log("✅ AI:", text);

    res.json({ text });

  } catch (err) {
    console.error("❌ ERROR:", err);

    res.status(500).json({
      text: "⚠️ Backend AI error. Check terminal.",
    });
  }
});

app.listen(5000, () => {
  console.log("🚀 Server running on http://localhost:5000");
});