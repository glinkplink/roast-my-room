import React, { useRef, useEffect } from "react";
import html2canvas from "html2canvas";
import confetti from "canvas-confetti";

export default function RoastResultCard({ result, imagePreview, onReset }) {
  const cardRef = useRef(null);

  const score = result?.score || 5;
  const vibe = result?.vibe || "questionable";
  const roast = result?.roast || "No roast available.";
  const advice = result?.advice || "";

  // Get score tier and styling
  const getScoreTier = (score) => {
    if (score >= 9) return { label: "IMMACULATE", color: "text-green-400", bg: "bg-green-500" };
    if (score >= 7) return { label: "ACCEPTABLE", color: "text-blue-400", bg: "bg-blue-500" };
    if (score >= 5) return { label: "MID", color: "text-yellow-400", bg: "bg-yellow-500" };
    if (score >= 3) return { label: "CONCERNING", color: "text-orange-400", bg: "bg-orange-500" };
    return { label: "DISASTER", color: "text-red-400", bg: "bg-red-500" };
  };

  const tier = getScoreTier(score);

  // Trigger confetti for high scores
  useEffect(() => {
    if (score >= 8) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
  }, [score]);

  const handleDownload = async () => {
    if (!cardRef.current) return;

    try {
      const canvas = await html2canvas(cardRef.current, {
        backgroundColor: "#000000",
        scale: 2,
        useCORS: true,
        logging: false,
      });

      const link = document.createElement("a");
      link.download = `roast-my-room-${Date.now()}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch (error) {
      console.error("Failed to generate image:", error);
      alert("Failed to download image. Please try again.");
    }
  };

  const handleShare = async () => {
    const shareText = `My room got a ${score}/10 - "${vibe}" on Roast My Room. ${roast.slice(0, 100)}${roast.length > 100 ? "..." : ""} #RoastMyRoom`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: "Roast My Room Results",
          text: shareText,
          url: window.location.href,
        });
      } catch (err) {
        if (err.name !== "AbortError") {
          await navigator.clipboard.writeText(shareText);
          alert("Link copied to clipboard!");
        }
      }
    } else {
      await navigator.clipboard.writeText(shareText);
      alert("Link copied to clipboard!");
    }
  };

  return (
    <div className="space-y-4">
      {/* Result Card - 9:16 aspect ratio for social sharing */}
      <div
        ref={cardRef}
        className="relative rounded-3xl bg-gradient-to-br from-orange-500 via-red-500 to-pink-600 p-5 shadow-2xl mx-auto overflow-hidden"
        style={{
          width: "100%",
          maxWidth: "405px",
          aspectRatio: "9 / 16",
          minHeight: "720px",
        }}
      >
        {/* Room Image Thumbnail */}
        {imagePreview && (
          <div className="relative rounded-2xl overflow-hidden mb-4 h-40">
            <img
              src={imagePreview}
              alt="Your room"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          </div>
        )}

        {/* Score Display */}
        <div className="text-center mb-4">
          <div className="inline-block">
            <span className="text-7xl font-black text-white drop-shadow-lg">
              {score}
            </span>
            <span className="text-3xl font-bold text-white/80">/10</span>
          </div>
          <div className={`inline-block ml-3 ${tier.bg} px-3 py-1 rounded-full`}>
            <span className="text-white font-black text-sm tracking-wider">
              {tier.label}
            </span>
          </div>
        </div>

        {/* Vibe Check */}
        <div className="bg-white/20 backdrop-blur-sm rounded-xl px-4 py-3 mb-4 text-center">
          <p className="text-white/70 text-xs uppercase tracking-wide font-semibold mb-1">
            VIBE CHECK
          </p>
          <p className="text-white text-xl font-black uppercase tracking-wide">
            "{vibe}"
          </p>
        </div>

        {/* Roast Text */}
        <div className="bg-white/15 backdrop-blur-md rounded-2xl p-4 mb-4">
          <p className="text-white/70 text-xs uppercase tracking-wide font-semibold mb-2">
            THE ROAST
          </p>
          <p className="text-white text-base italic leading-relaxed font-medium">
            "{roast}"
          </p>
        </div>

        {/* Advice (if exists) */}
        {advice && (
          <div className="bg-white/10 backdrop-blur-sm rounded-xl px-4 py-3 mb-4">
            <p className="text-white/70 text-xs uppercase tracking-wide font-semibold mb-1">
              PRO TIP
            </p>
            <p className="text-white/90 text-sm">{advice}</p>
          </div>
        )}

        {/* Footer - Branding */}
        <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between pt-3 border-t border-white/20">
          <p className="text-white/80 text-sm font-bold">RoastMyRoom.app</p>
          <button
            onClick={handleShare}
            className="px-3 py-1.5 bg-white/20 hover:bg-white/30 text-white text-xs font-bold rounded-full transition-all backdrop-blur-sm"
          >
            Share Results
          </button>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 justify-center">
        <button
          onClick={handleDownload}
          className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold rounded-xl hover:from-orange-600 hover:to-red-600 transition-all shadow-lg hover:shadow-xl"
        >
          Download Card
        </button>
        <button
          onClick={onReset}
          className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl transition-all border border-white/20"
        >
          Try Another
        </button>
      </div>

      {/* Social Share Buttons */}
      <div className="flex gap-2 justify-center">
        <button
          onClick={() => {
            const text = encodeURIComponent(
              `My room got a ${score}/10 on Roast My Room - "${vibe}" #RoastMyRoom`
            );
            window.open(
              `https://twitter.com/intent/tweet?text=${text}`,
              "_blank"
            );
          }}
          className="px-4 py-2 bg-black text-white text-sm font-semibold rounded-lg hover:bg-gray-900 transition-colors"
        >
          Share on X
        </button>
        <button
          onClick={async () => {
            const text = `My room got a ${score}/10 on Roast My Room - "${vibe}" #RoastMyRoom`;
            await navigator.clipboard.writeText(text);
            alert("Copied! Paste in your Instagram story");
          }}
          className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-sm font-semibold rounded-lg hover:from-purple-600 hover:to-pink-600 transition-colors"
        >
          Copy for Instagram
        </button>
      </div>
    </div>
  );
}
