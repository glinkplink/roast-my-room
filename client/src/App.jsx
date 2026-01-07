import React, { useRef, useState } from "react";
import { analyzeRoom } from "./lib/aiService";
import { checkRateLimit } from "./lib/security";
import RoastResultCard from "./components/RoastResultCard";

function App() {
  const [imageData, setImageData] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const fileInputRef = useRef(null);

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file");
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setError("Image must be less than 10MB");
      return;
    }

    // Create preview and convert to base64
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target.result;
      setImagePreview(base64);
      setImageData(base64);
      setError("");
      setResult(null);
    };
    reader.onerror = () => {
      setError("Failed to read image file");
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async () => {
    if (!imageData) {
      setError("Please upload a photo of your room first");
      return;
    }

    // Check rate limit
    const rateLimit = checkRateLimit();
    if (!rateLimit.allowed) {
      setError(rateLimit.message || "Rate limit exceeded. Please wait before trying again.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await analyzeRoom(imageData);

      // Parse the response
      let parsed;
      try {
        parsed = typeof response === "string" ? JSON.parse(response) : response;
      } catch {
        parsed = {
          score: 5,
          vibe: "questionable",
          roast: response || "Your room exists. That's... something.",
          advice: "Consider making some changes."
        };
      }

      setResult({
        score: parsed.score || 5,
        vibe: parsed.vibe || "mid",
        roast: parsed.roast || "No roast available.",
        advice: parsed.advice || "",
        rawResponse: response,
        timestamp: Date.now()
      });
    } catch (err) {
      console.error("Analysis error:", err);
      setError(err?.message || "Unable to analyze your room. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setImageData(null);
    setImagePreview(null);
    setResult(null);
    setError("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-800 text-white flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-2xl space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-2">Roast My Room</h1>
          <p className="text-lg font-semibold bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent">
            Upload your room. Get absolutely destroyed.
          </p>
        </div>

        {/* Upload Area */}
        <div className="bg-white/5 border border-white/10 rounded-2xl shadow-2xl p-6 md:p-8 backdrop-blur space-y-4">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />

          {!imagePreview ? (
            <button
              onClick={triggerFileInput}
              className="w-full h-64 border-2 border-dashed border-white/30 rounded-xl flex flex-col items-center justify-center gap-4 hover:border-orange-400/50 hover:bg-white/5 transition-all cursor-pointer group"
            >
              <div className="w-16 h-16 rounded-full bg-gradient-to-r from-orange-400 to-red-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <div className="text-center">
                <p className="text-white/80 font-medium">Drop your room photo here</p>
                <p className="text-white/50 text-sm">or click to browse</p>
              </div>
            </button>
          ) : (
            <div className="space-y-4">
              <div className="relative rounded-xl overflow-hidden">
                <img
                  src={imagePreview}
                  alt="Room preview"
                  className="w-full h-64 object-cover"
                />
                <button
                  onClick={handleReset}
                  className="absolute top-2 right-2 w-8 h-8 bg-black/50 hover:bg-black/70 rounded-full flex items-center justify-center transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          )}

          {/* Analyze Button */}
          <button
            onClick={handleAnalyze}
            disabled={!imageData || loading}
            className="w-full rounded-xl px-6 py-4 font-bold text-white bg-gradient-to-r from-orange-500 to-red-500 shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-xl hover:from-orange-600 hover:to-red-600 text-lg"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Analyzing your chaos...
              </span>
            ) : (
              "Roast My Room"
            )}
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-100">
            {error}
          </div>
        )}

        {/* Results */}
        {result && (
          <RoastResultCard
            result={result}
            imagePreview={imagePreview}
            onReset={handleReset}
          />
        )}
      </div>
    </div>
  );
}

export default App;
