import React from "react";
import { ThemeType, BorderStyleType, FontSizeType, CardStyle } from "../types";
import { Check, Settings, Eye, EyeOff, LayoutTemplate, Sparkles, User } from "lucide-react";

interface CardCustomizerProps {
  style: CardStyle;
  onChange: (newStyle: CardStyle) => void;
}

export default function CardCustomizer({ style, onChange }: CardCustomizerProps) {
  const themes: { id: ThemeType; name: string; bg: string; text: string }[] = [
    { id: "obsidian", name: "Obsidian", bg: "bg-zinc-950 border-zinc-800", text: "text-amber-100" },
    { id: "amber", name: "Amber Gold", bg: "bg-amber-100/90 border-amber-200", text: "text-amber-950" },
    { id: "sunset", name: "Sunset Cosmic", bg: "bg-gradient-to-r from-rose-950 to-orange-950", text: "text-orange-100" },
    { id: "indigo", name: "Indigo Royal", bg: "bg-indigo-950 border-indigo-900", text: "text-indigo-100" },
    { id: "sahara", name: "Sahara Sand", bg: "bg-[#FAF6F0] border-amber-900/10", text: "text-[#5C4033]" },
    { id: "moss", name: "Forest Moss", bg: "bg-emerald-950 border-emerald-900", text: "text-emerald-50" },
  ];

  const borders: { id: BorderStyleType; name: string }[] = [
    { id: "none", name: "Babu (None)" },
    { id: "thin", name: "Siriri (Thin)" },
    { id: "double", name: "Biyu (Double)" },
    { id: "ornate", name: "Kwalliya (Ornate)" },
  ];

  const fontSizes: { id: FontSizeType; name: string }[] = [
    { id: "sm", name: "Kadan (Small)" },
    { id: "md", name: "Tsaka-tsaki (Medium)" },
    { id: "lg", name: "Babba (Large)" },
    { id: "xl", name: "Kato (Huge)" },
  ];

  const updateStyle = <K extends keyof CardStyle>(key: K, value: CardStyle[K]) => {
    onChange({
      ...style,
      [key]: value,
    });
  };

  return (
    <div className="bg-zinc-900/60 p-6 rounded-2xl border border-zinc-800 backdrop-blur-sm flex flex-col gap-6" id="card-customizer">
      <div className="flex items-center gap-2 border-b border-zinc-800 pb-3">
        <Settings className="w-5 h-5 text-amber-400" />
        <h3 className="text-base font-bold text-zinc-100">Tsara Katinka (Customize Card Visuals)</h3>
      </div>

      {/* Theme selector */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Launi (Visual Theme)</label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {themes.map((theme) => (
            <button
              key={theme.id}
              onClick={() => updateStyle("theme", theme.id)}
              className={`flex items-center justify-between p-3 rounded-xl border text-left transition-all duration-200 ${
                style.theme === theme.id
                  ? "border-amber-500 bg-amber-500/10 ring-1 ring-amber-500/20"
                  : "border-zinc-800 bg-zinc-900/50 hover:border-zinc-700"
              }`}
            >
              <div className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-zinc-200">{theme.name}</span>
                <div className="flex gap-1">
                  <div className={`w-3.5 h-3.5 rounded-full ${theme.bg}`} />
                </div>
              </div>
              {style.theme === theme.id && <Check className="w-4 h-4 text-amber-400 shrink-0" />}
            </button>
          ))}
        </div>
      </div>

      {/* Border Style */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Kewaye (Border Style)</label>
        <div className="grid grid-cols-2 gap-2">
          {borders.map((b) => (
            <button
              key={b.id}
              onClick={() => updateStyle("borderStyle", b.id)}
              className={`px-3 py-2 text-xs rounded-xl font-medium border text-center transition-all duration-200 ${
                style.borderStyle === b.id
                  ? "border-amber-500 bg-amber-500/10 text-amber-400"
                  : "border-zinc-800 bg-zinc-900/30 hover:border-zinc-800 text-zinc-400 hover:text-zinc-200"
              }`}
            >
              {b.name}
            </button>
          ))}
        </div>
      </div>

      {/* Font Size Selector */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Girman Rubutu (Font Size)</label>
        <div className="grid grid-cols-4 gap-1.5">
          {fontSizes.map((fs) => (
            <button
              key={fs.id}
              onClick={() => updateStyle("fontSize", fs.id)}
              className={`py-2 px-1 text-[10px] md:text-xs rounded-lg font-medium border text-center transition-all duration-200 ${
                style.fontSize === fs.id
                  ? "border-amber-500 bg-amber-500/10 text-amber-400"
                  : "border-zinc-800 bg-zinc-900/30 text-zinc-400 hover:text-zinc-200"
              }`}
              title={fs.name}
            >
              {fs.id.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Visibility Toggles */}
      <div className="flex flex-col gap-3 pt-2 border-t border-zinc-800">
        <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Abubuwan da za a nuna (Content Visibility)</label>
        
        <div className="flex flex-col gap-2.5">
          {/* Show translation toggle */}
          <button
            onClick={() => updateStyle("showTranslation", !style.showTranslation)}
            className="flex items-center justify-between p-2.5 rounded-xl bg-zinc-900/40 hover:bg-zinc-900/80 border border-zinc-800/80 transition-all text-left"
          >
            <div className="flex items-center gap-2.5 text-zinc-300">
              {style.showTranslation ? <Eye className="w-4 h-4 text-amber-400" /> : <EyeOff className="w-4 h-4 text-zinc-500" />}
              <span className="text-xs font-medium">Turanci (English Translation)</span>
            </div>
            <div className={`w-8 h-4 rounded-full p-0.5 transition-all duration-200 ${style.showTranslation ? "bg-amber-500" : "bg-zinc-700"}`}>
              <div className={`w-3 h-3 rounded-full bg-zinc-950 transition-all duration-200 ${style.showTranslation ? "translate-x-4" : "translate-x-0"}`} />
            </div>
          </button>

          {/* Show reflection toggle */}
          <button
            onClick={() => updateStyle("showReflection", !style.showReflection)}
            className="flex items-center justify-between p-2.5 rounded-xl bg-zinc-900/40 hover:bg-zinc-900/80 border border-zinc-800/80 transition-all text-left"
          >
            <div className="flex items-center gap-2.5 text-zinc-300">
              {style.showReflection ? <Eye className="w-4 h-4 text-amber-400" /> : <EyeOff className="w-4 h-4 text-zinc-500" />}
              <span className="text-xs font-medium">Falsafa (Deep Reflection)</span>
            </div>
            <div className={`w-8 h-4 rounded-full p-0.5 transition-all duration-200 ${style.showReflection ? "bg-amber-500" : "bg-zinc-700"}`}>
              <div className={`w-3 h-3 rounded-full bg-zinc-950 transition-all duration-200 ${style.showReflection ? "translate-x-4" : "translate-x-0"}`} />
            </div>
          </button>
        </div>
      </div>

      {/* Author Input Field */}
      <div className="flex flex-col gap-2 pt-2 border-t border-zinc-800">
        <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1">
          <User className="w-3.5 h-3.5" />
          Sunan Mai Zayyana (Author Credit)
        </label>
        <input
          type="text"
          value={style.author}
          onChange={(e) => updateStyle("author", e.target.value)}
          placeholder="E.g., Zancen Hikima"
          className="w-full bg-zinc-950 text-zinc-200 border border-zinc-800 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-amber-500/80 transition-all"
          maxLength={25}
        />
      </div>
    </div>
  );
}
