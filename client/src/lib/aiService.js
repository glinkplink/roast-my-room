import { validateAPIResponse } from "./security";

export async function analyzeRoom(imageData) {
  const response = await fetch("/api/roast", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      image: imageData,
    }),
  });

  if (!response.ok) {
    let errorMessage = `Request failed with status ${response.status}`;
    try {
      const errorData = await response.json();
      errorMessage = errorData.error || errorMessage;
      // Remove any potential sensitive data
      errorMessage = errorMessage.replace(/api[_-]?key/gi, "[REDACTED]");
      errorMessage = errorMessage.replace(/bearer\s+[a-z0-9_-]+/gi, "[REDACTED]");
    } catch {
      errorMessage = "An error occurred. Please try again.";
    }
    throw new Error(errorMessage);
  }

  const data = await response.json();

  // Validate response structure and check for leaks
  const validation = validateAPIResponse(data);
  if (!validation.valid) {
    throw new Error(validation.error || "Invalid response from server");
  }

  return data.content || "";
}
