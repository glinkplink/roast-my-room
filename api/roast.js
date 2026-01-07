const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  // Parse request body if needed
  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch (e) {
      return res.status(400).json({ error: "Invalid JSON in request body" });
    }
  }

  const imageData = body?.image;

  // Validate image data
  if (!imageData || typeof imageData !== "string") {
    return res.status(400).json({ error: "Image data is required" });
  }

  // Check if it's a valid base64 data URL
  if (!imageData.startsWith("data:image/")) {
    return res.status(400).json({ error: "Invalid image format" });
  }

  // Estimate base64 size (roughly 4/3 of original)
  const estimatedSize = (imageData.length * 3) / 4;
  if (estimatedSize > MAX_IMAGE_SIZE) {
    return res.status(400).json({ error: "Image too large. Maximum size is 10MB" });
  }

  // Extract base64 data and media type
  const matches = imageData.match(/^data:(image\/\w+);base64,(.+)$/);
  if (!matches) {
    return res.status(400).json({ error: "Invalid base64 image format" });
  }

  const mediaType = matches[1];
  const base64Data = matches[2];

  // Check API key
  const apiKey = process.env.CLAUDE_API_KEY;
  if (!apiKey || apiKey.trim() === "" || apiKey.includes("placeholder")) {
    console.error("CLAUDE_API_KEY environment variable is not set");
    return res.status(500).json({ error: "Service configuration error" });
  }

  const systemPrompt = `You are the world's most savage interior design critic. Your job is to roast people's rooms with brutal honesty while being genuinely funny. You're like Simon Cowell meets a disappointed parent meets a Gen Z meme lord.

Analyze the room photo and provide a JSON response with these fields:
- "score": A number 1-10 rating of the room (1 = disaster zone, 10 = magazine worthy)
- "vibe": A short 2-4 word vibe check (e.g., "depression cave chic", "IKEA fever dream", "chaotic neutral", "suspiciously clean", "main character energy")
- "roast": 2-3 sentences of absolutely devastating but funny roast. Be specific about what you see. Reference actual items in the room. Make it hurt (in a funny way).
- "advice": One genuinely helpful tip to improve the room, delivered with a hint of sass.

Be savage but not mean-spirited. The goal is to make them laugh at themselves. Reference specific things you see in the image.

Output ONLY valid JSON, no markdown formatting.`;

  try {
    const baseUrl = process.env.CLAUDE_BASE_URL || "https://api.anthropic.com/v1/messages";
    const model = process.env.CLAUDE_MODEL || "claude-sonnet-4-20250514";

    const response = await fetch(baseUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: model,
        max_tokens: 1024,
        messages: [
          {
            role: "user",
            content: [
              {
                type: "image",
                source: {
                  type: "base64",
                  media_type: mediaType,
                  data: base64Data,
                },
              },
              {
                type: "text",
                text: "Roast this room. Be brutal, be funny, be specific about what you see. Output only valid JSON.",
              },
            ],
          },
        ],
        system: systemPrompt,
      }),
    });

    if (!response.ok) {
      const status = response.status;
      let errorMessage = "Failed to analyze room";

      try {
        const errorText = await response.text();
        console.error(`Claude API error ${status}:`, errorText.substring(0, 200));
      } catch {
        console.error(`Claude API error ${status}: Unable to read error response`);
      }

      if (status === 401 || status === 403) {
        errorMessage = "Authentication failed";
      } else if (status === 429) {
        errorMessage = "Rate limit exceeded. Please try again later.";
      } else if (status >= 500) {
        errorMessage = "Service temporarily unavailable";
      }

      return res.status(status).json({ error: errorMessage });
    }

    const data = await response.json();
    const content = data?.content?.[0]?.text || "";

    // Validate response doesn't contain sensitive data
    if (content.toLowerCase().includes("api") && content.toLowerCase().includes("key")) {
      console.error("Response may contain sensitive data - sanitizing");
      return res.status(500).json({ error: "Invalid response format" });
    }

    // Try to parse JSON from response
    let jsonResponse;
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        jsonResponse = JSON.parse(jsonMatch[0]);
      } else {
        jsonResponse = JSON.parse(content);
      }
    } catch (parseError) {
      console.error("Failed to parse JSON response:", parseError);
      return res.status(200).json({ content });
    }

    // Validate JSON structure
    if (
      jsonResponse.score === undefined ||
      !jsonResponse.vibe ||
      !jsonResponse.roast
    ) {
      console.error("Invalid JSON structure:", jsonResponse);
      return res.status(200).json({ content });
    }

    return res.status(200).json({ content: JSON.stringify(jsonResponse) });
  } catch (error) {
    console.error("Room roast API handler error:", error.message);
    return res.status(500).json({
      error: "An error occurred while processing your request",
    });
  }
}
