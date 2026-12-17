
require("dotenv").config();

let aiClient;

async function getGeminiClient() {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("Gemini API key is missing in .env");
  }

  if (!aiClient) {
    const { GoogleGenAI } = await import("@google/genai");

    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });
  }

  return aiClient;
}

// Extract HTTP status from Gemini SDK errors.
function getStatusCode(error) {
  const possibleStatuses = [
    error?.status,
    error?.statusCode,
    error?.code,
    error?.response?.status,
    error?.error?.code,
    error?.cause?.status,
  ];

  for (const value of possibleStatuses) {
    const parsed = Number(value);

    if (
      Number.isInteger(parsed) &&
      parsed >= 100 &&
      parsed <= 599
    ) {
      return parsed;
    }
  }

  const message = String(error?.message || "");

  const match = message.match(
    /\b(400|401|403|404|408|429|500|502|503|504)\b/
  );

  return match ? Number(match[1]) : 0;
}

// Check whether an error can be retried.
function isRetryableError(error) {
  const status = getStatusCode(error);

  return (
    status === 408 ||
    status === 429 ||
    status === 500 ||
    status === 502 ||
    status === 503 ||
    status === 504
  );
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Generate content with exponential backoff.
async function generateWithRetry(client, model, prompt) {
  const maxAttempts = 3;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      console.log(
        `Gemini request: model=${model}, attempt=${attempt}/${maxAttempts}`
      );

      const response = await client.models.generateContent({
        model,
        contents: prompt,
        config: {
          maxOutputTokens: 1200,
        },
      });

      const generatedText = response?.text?.trim();

      if (!generatedText) {
        throw new Error("Gemini returned an empty response.");
      }

      console.log(
        `Gemini success: model=${model}, attempt=${attempt}`
      );

      return generatedText;

    } catch (error) {
      const status = getStatusCode(error);

      console.error(
        `Gemini error: model=${model}, status=${status || "unknown"}, attempt=${attempt}`,
        error.message
      );

      // Stop immediately for permanent errors.
      if (!isRetryableError(error)) {
        throw error;
      }

      // Stop after the final attempt.
      if (attempt === maxAttempts) {
        throw error;
      }

      // Exponential backoff: approximately 2s, then 4s.
      const delay = Math.min(
        2000 * Math.pow(2, attempt - 1),
        15000
      );

      const jitter = Math.floor(Math.random() * 700);

      console.log(
        `Retrying Gemini model ${model} after ${delay + jitter}ms`
      );

      await wait(delay + jitter);
    }
  }

  throw new Error("Gemini generation failed.");
}

// Generate AI content using primary and fallback models.
async function generateAIContent(prompt) {
  const client = await getGeminiClient();

  // You can override model order through .env.
  const models = process.env.GEMINI_MODELS
    ? process.env.GEMINI_MODELS
        .split(",")
        .map((model) => model.trim())
        .filter(Boolean)
    : [
        "gemini-3.5-flash-lite",
        "gemini-3.8-flash",
      ];

  let lastError;

  for (const model of models) {
    try {
      return await generateWithRetry(
        client,
        model,
        prompt
      );

    } catch (error) {
      lastError = error;

      // Invalid key, permission errors, invalid request, etc.
      // should not trigger unnecessary model switching.
      if (!isRetryableError(error)) {
        throw error;
      }

      console.warn(
        `Model ${model} unavailable. Moving to the next fallback model.`
      );
    }
  }

  console.error(
    "All configured Gemini models failed."
  );

  throw lastError || new Error(
    "All Gemini models are currently unavailable."
  );
}

module.exports = {
  generateAIContent,
};
