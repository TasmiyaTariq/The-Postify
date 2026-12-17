
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const { generateAIContent } = require("../config/gemini");

router.post("/generate", authMiddleware, async (req, res) => {
  try {
    const {
      topic,
      platform,
      tone,
      language,
      audience,
      keywords,
    } = req.body;

    if (!topic || !platform) {
      return res.status(400).json({
        success: false,
        message: "Topic and platform are required.",
      });
    }

    const prompt = `
You are an expert social media content creator.

Create an engaging social media post using these details:

Topic: ${String(topic).slice(0, 500)}
Platform: ${String(platform).slice(0, 50)}
Tone: ${String(tone || "Professional").slice(0, 50)}
Language: ${String(language || "English").slice(0, 50)}
Target Audience: ${String(audience || "General audience").slice(0, 200)}
Keywords: ${String(keywords || "Relevant keywords").slice(0, 300)}

Return the result in this format:

Title:
Caption:
Post Content:
Hashtags:
Call to Action:

Make the content suitable for the selected platform.
Do not include explanations outside the requested content.
`;

    const generatedContent = await generateAIContent(prompt);

    return res.status(200).json({
      success: true,
      message: "AI content generated successfully.",
      content: generatedContent,
    });

  } catch (error) {
    console.error("AI generation route error:", error.message);

    const errorText = String(error.message || "");
    const status =
      Number(error.status || error.statusCode || error.code) ||
      (/\b503\b/.test(errorText) ? 503 : 0) ||
      (/\b429\b/.test(errorText) ? 429 : 0);

    if (status === 503 || status >= 500) {
      return res.status(503).json({
        success: false,
        message:
          "AI service is temporarily busy. Please try again in a few moments.",
      });
    }

    if (status === 429) {
      return res.status(429).json({
        success: false,
        message:
          "AI request limit reached. Please wait and try again.",
      });
    }

    return res.status(500).json({
      success: false,
      message:
        "Unable to generate AI content. Please check the server logs.",
    });
  }
});

module.exports = router;
