import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Play, Square, Copy, Download, Sparkles, BookOpen, Volume2, Check, ChevronRight } from "lucide-react";
import { Proverb, CardStyle } from "../types";

interface WisdomCardProps {
  proverb: Proverb;
  style: CardStyle;
  onExplain: () => void;
  isExplaining: boolean;
}

export default function WisdomCard({ proverb, style, onExplain, isExplaining }: WisdomCardProps) {
  const [copied, setCopied] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [downloading, setDownloading] = useState(false);

  // Stop audio if proverb changes
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  }, [proverb.id]);

  const handleCopy = () => {
    const textToCopy = `"${proverb.proverb}"\n\nTranslation: ${proverb.translation}\nReflection: ${proverb.reflection}\n\n#ZancenHikima #HausaWisdom`;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePlayTTS = async () => {
    if (isPlaying) {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setIsPlaying(false);
      return;
    }

    setAudioError(null);
    try {
      setIsPlaying(true);
      // Fetch TTS Audio from backend
      const response = await fetch("/api/tts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text: proverb.proverb }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to generate audio");
      }

      const data = await response.json();
      if (data.audio) {
        // Create audio URL from base64 string
        const audioUrl = `data:audio/mp3;base64,${data.audio}`;
        if (audioRef.current) {
          audioRef.current.src = audioUrl;
        } else {
          audioRef.current = new Audio(audioUrl);
        }

        audioRef.current.onended = () => {
          setIsPlaying(false);
        };

        audioRef.current.onerror = () => {
          setAudioError("Tirelar sauti ta kasa lodi (Audio loading failed)");
          setIsPlaying(false);
        };

        await audioRef.current.play();
      } else {
        throw new Error("No audio payload returned");
      }
    } catch (err: any) {
      console.error("Audio playback error:", err);
      setAudioError(err.message || "Sauti bai lodu ba (Error loading sound)");
      setIsPlaying(false);
    }
  };

  // Modern HTML canvas-based downloader for beautiful card share
  const handleDownload = () => {
    setDownloading(true);
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 800;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setDownloading(false);
      return;
    }

    // Colors mapping based on theme
    let bgGradient: CanvasGradient;
    let textColor = "#ffffff";
    let accentColor = "#D97706"; // Gold
    let transColor = "#E5E7EB";
    let reflectColor = "#9CA3AF";

    if (style.theme === "obsidian") {
      bgGradient = ctx.createLinearGradient(0, 0, 0, 800);
      bgGradient.addColorStop(0, "#09090b");
      bgGradient.addColorStop(1, "#18181b");
      textColor = "#FEF3C7"; // Amber 100
      accentColor = "#F59E0B"; // Amber 500
      transColor = "#D1D5DB"; // Gray 300
      reflectColor = "#9CA3AF"; // Gray 400
    } else if (style.theme === "amber") {
      bgGradient = ctx.createLinearGradient(0, 0, 0, 800);
      bgGradient.addColorStop(0, "#FFFDF9");
      bgGradient.addColorStop(1, "#FEF3C7");
      textColor = "#78350F"; // Amber 900
      accentColor = "#B45309"; // Amber 700
      transColor = "#92400E"; // Amber 800
      reflectColor = "#B45309";
    } else if (style.theme === "sunset") {
      bgGradient = ctx.createLinearGradient(0, 0, 1200, 800);
      bgGradient.addColorStop(0, "#2c0e0e");
      bgGradient.addColorStop(0.5, "#2d0b1e");
      bgGradient.addColorStop(1, "#0d1b2e");
      textColor = "#FFF7ED"; // Orange 50
      accentColor = "#FB923C"; // Orange 400
      transColor = "#E2E8F0"; // Slate 200
      reflectColor = "#94A3B8"; // Slate 400
    } else if (style.theme === "indigo") {
      bgGradient = ctx.createLinearGradient(0, 0, 0, 800);
      bgGradient.addColorStop(0, "#020617");
      bgGradient.addColorStop(1, "#0f172a");
      textColor = "#EEF2F6"; // Slate 50
      accentColor = "#818CF8"; // Indigo 400
      transColor = "#CBD5E1"; // Slate 300
      reflectColor = "#94A3B8";
    } else if (style.theme === "sahara") {
      bgGradient = ctx.createLinearGradient(0, 0, 0, 800);
      bgGradient.addColorStop(0, "#FAF6F0");
      bgGradient.addColorStop(1, "#EFEAE2");
      textColor = "#4A2F13"; // Deep desert brown
      accentColor = "#8C6239";
      transColor = "#664C31";
      reflectColor = "#8A735E";
    } else {
      // moss
      bgGradient = ctx.createLinearGradient(0, 0, 0, 800);
      bgGradient.addColorStop(0, "#022c22");
      bgGradient.addColorStop(1, "#064e3b");
      textColor = "#ECFDF5"; // Emerald 50
      accentColor = "#34D399"; // Emerald 400
      transColor = "#D1FAE5"; // Emerald 100
      reflectColor = "#A7F3D0";
    }

    // Apply background
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, 1200, 800);

    // Subtle background decorative circles or lines
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.08;
    ctx.beginPath();
    ctx.arc(1000, 200, 400, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(200, 600, 300, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1.0;

    // Drawing Borders
    if (style.borderStyle !== "none") {
      ctx.strokeStyle = accentColor;
      ctx.globalAlpha = 0.35;
      if (style.borderStyle === "thin") {
        ctx.lineWidth = 4;
        ctx.strokeRect(40, 40, 1120, 720);
      } else if (style.borderStyle === "double") {
        ctx.lineWidth = 4;
        ctx.strokeRect(40, 40, 1120, 720);
        ctx.strokeRect(52, 52, 1096, 696);
      } else if (style.borderStyle === "ornate") {
        ctx.lineWidth = 8;
        ctx.strokeRect(40, 40, 1120, 720);
        ctx.lineWidth = 2;
        ctx.strokeRect(52, 52, 1096, 696);
        // Draw ornate corner accents
        const corners = [
          [40, 40, 80, 80],
          [1160, 40, 1120, 80],
          [40, 760, 80, 720],
          [1160, 760, 1120, 720]
        ];
        ctx.fillStyle = accentColor;
        corners.forEach(([cx, cy, ax, ay]) => {
          ctx.fillRect(cx - 10, cy - 10, 20, 20);
        });
      }
      ctx.globalAlpha = 1.0;
    }

    // Draw Category Title
    ctx.fillStyle = accentColor;
    ctx.font = "bold 20px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`#ZANCEN HIKIMA — ${proverb.category.toUpperCase()}`, 600, 120);

    // Divider
    ctx.strokeStyle = accentColor;
    ctx.globalAlpha = 0.25;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(450, 160);
    ctx.lineTo(750, 160);
    ctx.stroke();
    ctx.globalAlpha = 1.0;

    // Draw Proverb (Hausa)
    ctx.fillStyle = textColor;
    ctx.font = "italic 44px sans-serif";
    ctx.textAlign = "center";
    const words = proverb.proverb.split(" ");
    let line = "";
    const proverbLines: string[] = [];
    const maxWidth = 950;
    const lineHeight = 65;

    for (let i = 0; i < words.length; i++) {
      const testLine = line + words[i] + " ";
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && i > 0) {
        proverbLines.push(line);
        line = words[i] + " ";
      } else {
        line = testLine;
      }
    }
    proverbLines.push(line);

    let currentY = 280;
    proverbLines.forEach((pLine) => {
      ctx.fillText(`“ ${pLine.trim()} ”`, 600, currentY);
      currentY += lineHeight;
    });

    // Draw English Translation
    if (style.showTranslation) {
      currentY += 40;
      ctx.fillStyle = transColor;
      ctx.font = "30px sans-serif";
      
      const transWords = proverb.translation.split(" ");
      let transLine = "";
      const transLines: string[] = [];
      
      for (let i = 0; i < transWords.length; i++) {
        const testLine = transLine + transWords[i] + " ";
        const metrics = ctx.measureText(testLine);
        if (metrics.width > maxWidth && i > 0) {
          transLines.push(transLine);
          transLine = transWords[i] + " ";
        } else {
          transLine = testLine;
        }
      }
      transLines.push(transLine);

      transLines.forEach((tLine) => {
        ctx.fillText(tLine.trim(), 600, currentY);
        currentY += 45;
      });
    }

    // Draw Reflection
    if (style.showReflection) {
      currentY += 40;
      ctx.fillStyle = reflectColor;
      ctx.font = "italic 22px sans-serif";
      
      const refWords = proverb.reflection.split(" ");
      let refLine = "";
      const refLines: string[] = [];
      const refMaxWidth = 900;
      
      for (let i = 0; i < refWords.length; i++) {
        const testLine = refLine + refWords[i] + " ";
        const metrics = ctx.measureText(testLine);
        if (metrics.width > refMaxWidth && i > 0) {
          refLines.push(refLine);
          refLine = refWords[i] + " ";
        } else {
          refLine = testLine;
        }
      }
      refLines.push(refLine);

      refLines.forEach((rLine) => {
        ctx.fillText(rLine.trim(), 600, currentY);
        currentY += 35;
      });
    }

    // Signature/Author
    ctx.fillStyle = accentColor;
    ctx.font = "18px monospace";
    ctx.fillText(`Zayyana: ${style.author || "Zancen Hikima"}`, 600, 690);

    ctx.fillStyle = reflectColor;
    ctx.font = "14px monospace";
    ctx.fillText("Hanyar sadarwa ta zancen hikima (AI Studio Build)", 600, 720);

    // Save image
    try {
      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `Zancen_Hikima_${proverb.id}.png`;
      a.click();
    } catch (e) {
      console.error("Canvas export failed", e);
    } finally {
      setDownloading(false);
    }
  };

  const getThemeStyles = () => {
    switch (style.theme) {
      case "obsidian":
        return "bg-gradient-to-br from-zinc-950 to-zinc-900 text-amber-50 border-amber-500/20";
      case "amber":
        return "bg-gradient-to-br from-amber-50/90 to-amber-100/90 text-amber-950 border-amber-800/20";
      case "sunset":
        return "bg-gradient-to-br from-[#1e0a1a] via-[#10081d] to-[#0a1628] text-orange-50 border-orange-500/10";
      case "indigo":
        return "bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-indigo-50 border-indigo-500/20";
      case "sahara":
        return "bg-gradient-to-br from-[#FAF6F0] to-[#EFEAE2] text-[#422B13] border-[#8C6239]/20";
      case "moss":
        return "bg-gradient-to-br from-emerald-950 via-teal-950 to-zinc-950 text-emerald-50 border-emerald-500/20";
    }
  };

  const getBorderStyles = () => {
    switch (style.borderStyle) {
      case "none":
        return "";
      case "thin":
        return "border border-current/20 p-6 rounded-lg";
      case "double":
        return "border-4 border-double border-current/25 p-5 rounded-lg";
      case "ornate":
        return "border-4 border-current/30 p-5 rounded-lg relative before:absolute before:inset-2 before:border before:border-current/15 before:pointer-events-none before:rounded-md";
    }
  };

  const getFontSizeClass = () => {
    switch (style.fontSize) {
      case "sm":
        return "text-xl md:text-2xl leading-relaxed";
      case "md":
        return "text-2xl md:text-3xl leading-relaxed font-semibold";
      case "lg":
        return "text-3xl md:text-4xl leading-relaxed font-bold";
      case "xl":
        return "text-4xl md:text-5xl leading-relaxed font-extrabold";
    }
  };

  return (
    <div className="w-full flex flex-col gap-6">
      {/* Visual Card Component Container */}
      <motion.div
        layout
        className={`w-full min-h-[350px] relative overflow-hidden rounded-2xl shadow-xl border p-8 flex flex-col justify-between transition-all duration-300 ${getThemeStyles()}`}
        id={`card-${proverb.id}`}
      >
        {/* Ornate Background details */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-current opacity-[0.02] rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-current opacity-[0.02] rounded-full blur-3xl -ml-16 -mb-16 pointer-events-none" />

        <div className={`flex flex-col flex-grow justify-center gap-6 ${getBorderStyles()}`}>
          {/* Header */}
          <div className="flex justify-between items-center text-xs font-mono opacity-60 uppercase tracking-widest border-b border-current/10 pb-3 mb-2">
            <span>{proverb.category}</span>
            <span>#ZancenHikima</span>
          </div>

          {/* Core Proverb */}
          <div className="flex-grow flex flex-col justify-center gap-4 py-4 text-center">
            <motion.h2
              key={proverb.proverb}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className={`font-serif italic ${getFontSizeClass()} text-balance tracking-tight`}
            >
              “ {proverb.proverb} ”
            </motion.h2>

            {/* Translation */}
            {style.showTranslation && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.85 }}
                className="text-sm md:text-base font-sans opacity-90 max-w-2xl mx-auto mt-2 border-t border-current/5 pt-3"
              >
                {proverb.translation}
              </motion.p>
            )}

            {/* Reflection */}
            {style.showReflection && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.75 }}
                className="text-xs md:text-sm font-sans italic opacity-75 max-w-xl mx-auto mt-1"
              >
                {proverb.reflection}
              </motion.p>
            )}
          </div>

          {/* Footer Signature */}
          <div className="flex justify-between items-center text-[11px] font-mono opacity-50 border-t border-current/10 pt-3">
            <span>Zayyana: {style.author || "Zancen Hikima"}</span>
            <span>Amana da Gaskiya</span>
          </div>
        </div>
      </motion.div>

      {/* Control Buttons row */}
      <div className="flex flex-wrap gap-2 justify-between items-center bg-zinc-900/40 p-3 rounded-xl border border-zinc-800 backdrop-blur-sm">
        <div className="flex flex-wrap gap-2">
          {/* Play/Listen Audio Button */}
          <button
            onClick={handlePlayTTS}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              isPlaying
                ? "bg-red-500/20 text-red-300 border border-red-500/40"
                : "bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30"
            }`}
            id="btn-play-tts"
            title="Listen to the proverb in Hausa (Saurari karatun)"
          >
            {isPlaying ? (
              <>
                <Square className="w-4 h-4 text-red-400 animate-pulse" />
                <span>Tsaya (Stop)</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 text-amber-400" />
                <span>Saurari (Listen)</span>
              </>
            )}
          </button>

          {/* Copy Button */}
          <button
            onClick={handleCopy}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700/60 transition-all duration-200"
            id="btn-copy-wisdom"
            title="Copy to clipboard"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-green-400" />
                <span className="text-green-300">An Kwafa!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Kwafa (Copy)</span>
              </>
            )}
          </button>

          {/* Download Image Button */}
          <button
            onClick={handleDownload}
            disabled={downloading}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700/60 transition-all duration-200 disabled:opacity-50"
            id="btn-download-wisdom"
            title="Download visual card as PNG image"
          >
            <Download className="w-4 h-4" />
            <span>{downloading ? "Ana saukarwa..." : "Saukar (Download)"}</span>
          </button>
        </div>

        {/* AI Explain Button */}
        <button
          onClick={onExplain}
          disabled={isExplaining}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-zinc-950 shadow-md transition-all duration-200 disabled:opacity-50"
          id="btn-ai-explain"
          title="Explore deep Hausa and English philosophical explanation using Gemini API"
        >
          <Sparkles className="w-4 h-4" />
          <span>{isExplaining ? "Tafsir..." : "Tafsir (Deep Meaning)"}</span>
        </button>
      </div>

      {/* Audio Error message */}
      <AnimatePresence>
        {audioError && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="text-xs text-red-400 bg-red-950/20 border border-red-500/20 p-2.5 rounded-lg font-mono"
          >
            {audioError}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
