import React, { useRef, useEffect } from "react";
import html2canvas from "html2canvas";
import confetti from "canvas-confetti";

export default function RoastResultCard({ result, imagePreview, onReset }) {
  const cardRef = useRef(null);

  const score = result?.score || 5;
  const vibe = result?.vibe || "questionable";
  const roast = result?.roast || "No roast available.";
  const advice = result?.advice || "";

  // Truncate text if too long
  const truncatedRoast = roast.length > 280 ? roast.slice(0, 280) + "..." : roast;
  const truncatedAdvice = advice.length > 120 ? advice.slice(0, 120) + "..." : advice;

  const getScoreTier = (score) => {
    if (score >= 9) return { label: "IMMACULATE", bg: "#22c55e" };
    if (score >= 7) return { label: "ACCEPTABLE", bg: "#3b82f6" };
    if (score >= 5) return { label: "MID", bg: "#eab308" };
    if (score >= 3) return { label: "CONCERNING", bg: "#f97316" };
    return { label: "DISASTER", bg: "#ef4444" };
  };

  const tier = getScoreTier(score);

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
        backgroundColor: "#1a1a1a",
        scale: 2,
        useCORS: true,
        logging: false,
        allowTaint: true,
      });

      const link = document.createElement("a");
      link.download = `roast-my-room-${Date.now()}.png`;
      link.href = canvas.toDataURL("image/png");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Failed to generate image:", error);
      alert("Failed to download image. Please try again.");
    }
  };

  const handleShare = async () => {
    const shareText = `My room got a ${score}/10 - "${vibe}" on Roast My Room. #RoastMyRoom`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: "Roast My Room Results",
          text: shareText,
        });
      } catch (err) {
        if (err.name !== "AbortError") {
          await navigator.clipboard.writeText(shareText);
          alert("Copied to clipboard!");
        }
      }
    } else {
      await navigator.clipboard.writeText(shareText);
      alert("Copied to clipboard!");
    }
  };

  return (
    <div className="space-y-4">
      {/* Result Card */}
      <div
        ref={cardRef}
        style={{
          width: "100%",
          maxWidth: "405px",
          height: "720px",
          background: "linear-gradient(135deg, #f97316 0%, #ef4444 50%, #ec4899 100%)",
          borderRadius: "24px",
          padding: "20px",
          margin: "0 auto",
          position: "relative",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Room Image Thumbnail */}
        {imagePreview && (
          <div style={{
            borderRadius: "16px",
            overflow: "hidden",
            marginBottom: "16px",
            height: "140px",
            flexShrink: 0,
          }}>
            <img
              src={imagePreview}
              alt="Your room"
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>
        )}

        {/* Score Display */}
        <div style={{ textAlign: "center", marginBottom: "16px", flexShrink: 0 }}>
          <span style={{
            fontSize: "72px",
            fontWeight: "900",
            color: "white",
            textShadow: "2px 2px 4px rgba(0,0,0,0.3)",
          }}>
            {score}
          </span>
          <span style={{ fontSize: "28px", fontWeight: "700", color: "rgba(255,255,255,0.8)" }}>
            /10
          </span>
          <span style={{
            display: "inline-block",
            marginLeft: "12px",
            backgroundColor: tier.bg,
            padding: "4px 12px",
            borderRadius: "9999px",
            color: "white",
            fontWeight: "900",
            fontSize: "12px",
            letterSpacing: "0.05em",
          }}>
            {tier.label}
          </span>
        </div>

        {/* Vibe Check */}
        <div style={{
          backgroundColor: "rgba(255,255,255,0.2)",
          borderRadius: "12px",
          padding: "12px 16px",
          marginBottom: "16px",
          textAlign: "center",
          flexShrink: 0,
        }}>
          <p style={{
            color: "rgba(255,255,255,0.7)",
            fontSize: "10px",
            textTransform: "uppercase",
            letterSpacing: "0.1em",
            fontWeight: "600",
            marginBottom: "4px",
          }}>
            VIBE CHECK
          </p>
          <p style={{
            color: "white",
            fontSize: "18px",
            fontWeight: "900",
            textTransform: "uppercase",
          }}>
            "{vibe}"
          </p>
        </div>

        {/* Roast Text */}
        <div style={{
          backgroundColor: "rgba(255,255,255,0.15)",
          borderRadius: "16px",
          padding: "16px",
          marginBottom: "12px",
          flex: "1",
          overflow: "hidden",
        }}>
          <p style={{
            color: "rgba(255,255,255,0.7)",
            fontSize: "10px",
            textTransform: "uppercase",
            letterSpacing: "0.1em",
            fontWeight: "600",
            marginBottom: "8px",
          }}>
            THE ROAST
          </p>
          <p style={{
            color: "white",
            fontSize: "14px",
            fontStyle: "italic",
            lineHeight: "1.5",
            fontWeight: "500",
          }}>
            "{truncatedRoast}"
          </p>
        </div>

        {/* Advice */}
        {truncatedAdvice && (
          <div style={{
            backgroundColor: "rgba(255,255,255,0.1)",
            borderRadius: "12px",
            padding: "12px 16px",
            marginBottom: "12px",
            flexShrink: 0,
          }}>
            <p style={{
              color: "rgba(255,255,255,0.7)",
              fontSize: "10px",
              textTransform: "uppercase",
              letterSpacing: "0.1em",
              fontWeight: "600",
              marginBottom: "4px",
            }}>
              PRO TIP
            </p>
            <p style={{ color: "rgba(255,255,255,0.9)", fontSize: "12px" }}>
              {truncatedAdvice}
            </p>
          </div>
        )}

        {/* Footer */}
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          paddingTop: "12px",
          borderTop: "1px solid rgba(255,255,255,0.2)",
          flexShrink: 0,
        }}>
          <p style={{ color: "rgba(255,255,255,0.8)", fontSize: "14px", fontWeight: "700" }}>
            RoastMyRoom.app
          </p>
          <button
            onClick={handleShare}
            style={{
              backgroundColor: "rgba(255,255,255,0.2)",
              color: "white",
              fontSize: "12px",
              fontWeight: "700",
              padding: "6px 12px",
              borderRadius: "9999px",
              border: "none",
              cursor: "pointer",
            }}
          >
            Share Results
          </button>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 justify-center">
        <button
          onClick={handleDownload}
          className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold rounded-xl hover:from-orange-600 hover:to-red-600 transition-all shadow-lg"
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

      {/* Social Share */}
      <div className="flex gap-2 justify-center">
        <button
          onClick={() => {
            const text = encodeURIComponent(
              `My room got a ${score}/10 on Roast My Room - "${vibe}" #RoastMyRoom`
            );
            window.open(`https://twitter.com/intent/tweet?text=${text}`, "_blank");
          }}
          className="px-4 py-2 bg-black text-white text-sm font-semibold rounded-lg hover:bg-gray-900"
        >
          Share on X
        </button>
        <button
          onClick={async () => {
            const text = `My room got a ${score}/10 on Roast My Room - "${vibe}" #RoastMyRoom`;
            await navigator.clipboard.writeText(text);
            alert("Copied! Paste in your Instagram story");
          }}
          className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-sm font-semibold rounded-lg"
        >
          Copy for Instagram
        </button>
      </div>
    </div>
  );
}
