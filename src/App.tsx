import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { defaultProverbs } from "./data/defaultProverbs";
import { Proverb, CardStyle, CATEGORY_LABELS } from "./types";
import WisdomCard from "./components/WisdomCard";
import CardCustomizer from "./components/CardCustomizer";
import { 
  Sparkles, 
  Plus, 
  Compass, 
  BookOpen, 
  X, 
  HelpCircle, 
  Feather, 
  Heart, 
  Activity, 
  Check, 
  AlertCircle, 
  Search,
  RefreshCw,
  FileText
} from "lucide-react";

export default function App() {
  // State variables
  const [proverbs, setProverbs] = useState<Proverb[]>(() => {
    // Attempt local storage load
    try {
      const saved = localStorage.getItem("zancen_hikima_proverbs");
      return saved ? JSON.parse(saved) : defaultProverbs;
    } catch {
      return defaultProverbs;
    }
  });

  const [selectedProverbId, setSelectedProverbId] = useState<string>(
    proverbs.length > 0 ? proverbs[0].id : ""
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  // New Proverb Generation State
  const [generationTopic, setGenerationTopic] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);

  // New Manual Proverb Input State
  const [showAddModal, setShowAddModal] = useState(false);
  const [customProverbText, setCustomProverbText] = useState("");
  const [customTranslation, setCustomTranslation] = useState("");
  const [customReflection, setCustomReflection] = useState("");
  const [customCategory, setCustomCategory] = useState("Rayuwa & Hikima");

  // AI Explanation State
  const [explanation, setExplanation] = useState<string | null>(null);
  const [isExplaining, setIsExplaining] = useState(false);
  const [explainError, setExplainError] = useState<string | null>(null);

  // Customizer styling state
  const [cardStyle, setCardStyle] = useState<CardStyle>({
    theme: "obsidian",
    showTranslation: true,
    showReflection: true,
    borderStyle: "ornate",
    fontSize: "md",
    author: "Zancen Hikima",
  });

  // Save proverbs to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("zancen_hikima_proverbs", JSON.stringify(proverbs));
    } catch (e) {
      console.error("Failed to save to localStorage", e);
    }
  }, [proverbs]);

  // Find active proverb
  const activeProverb = proverbs.find((p) => p.id === selectedProverbId) || proverbs[0];

  // Reset explanation when active proverb changes
  useEffect(() => {
    setExplanation(activeProverb?.detailedExplanation || null);
    setExplainError(null);
  }, [selectedProverbId]);

  // Handle AI Proverb Generation
  const handleGenerateProverb = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!generationTopic.trim()) return;

    setIsGenerating(true);
    setGenerationError(null);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: generationTopic }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Sun kasa samar da sabon zance (Failed to generate)");
      }

      const newProverbData = await response.json();
      const newId = `generated-${Date.now()}`;
      const newProverb: Proverb = {
        id: newId,
        proverb: newProverbData.proverb,
        translation: newProverbData.translation,
        reflection: newProverbData.reflection,
        category: newProverbData.category || "Rayuwa & Hikima",
        isCustom: true,
      };

      setProverbs((prev) => [newProverb, ...prev]);
      setSelectedProverbId(newId);
      setGenerationTopic("");
    } catch (err: any) {
      console.error(err);
      setGenerationError(err.message || "An samu matsala wajen kera zance (Error generating proverb)");
    } finally {
      setIsGenerating(false);
    }
  };

  // Handle AI Explanation Request
  const handleExplainProverb = async () => {
    if (!activeProverb) return;
    setIsExplaining(true);
    setExplainError(null);
    setExplanation(null);

    try {
      const response = await fetch("/api/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          proverb: activeProverb.proverb,
          translation: activeProverb.translation,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "An kasa samun bayani (Failed to load interpretation)");
      }

      const data = await response.json();
      setExplanation(data.explanation);

      // Save explanation locally into state to keep it cached
      setProverbs((prev) =>
        prev.map((p) =>
          p.id === activeProverb.id ? { ...p, detailedExplanation: data.explanation } : p
        )
      );
    } catch (err: any) {
      console.error(err);
      setExplainError(err.message || "An samu kuskure wajen kawo bayani (Error loading interpretation)");
    } finally {
      setIsExplaining(false);
    }
  };

  // Add Manual Custom Proverb
  const handleAddCustomProverb = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customProverbText.trim()) return;

    const newId = `custom-${Date.now()}`;
    const newProverb: Proverb = {
      id: newId,
      proverb: customProverbText.trim(),
      translation: customTranslation.trim() || "Custom user translation",
      reflection: customReflection.trim() || "Created by you",
      category: customCategory,
      isCustom: true,
    };

    setProverbs((prev) => [newProverb, ...prev]);
    setSelectedProverbId(newId);
    
    // Reset fields & close
    setCustomProverbText("");
    setCustomTranslation("");
    setCustomReflection("");
    setShowAddModal(false);
  };

  // Delete proverb
  const handleDeleteProverb = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = proverbs.filter((p) => p.id !== id);
    setProverbs(updated);
    if (selectedProverbId === id && updated.length > 0) {
      setSelectedProverbId(updated[0].id);
    }
  };

  // Reset to default
  const handleResetDefaults = () => {
    if (window.confirm("Shin kana son mayar da komai yadda yake tun farko? (Do you want to reset to defaults?)")) {
      setProverbs(defaultProverbs);
      setSelectedProverbId(defaultProverbs[0].id);
      localStorage.removeItem("zancen_hikima_proverbs");
    }
  };

  // Filter proverbs based on category and search query
  const filteredProverbs = proverbs.filter((p) => {
    const matchesCategory = selectedCategory === "all" || p.category === selectedCategory;
    const matchesSearch = 
      p.proverb.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.translation.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.reflection.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#EAE6E1] flex flex-col font-serif relative border-[12px] border-[#151515]">
      
      {/* Decorative Golden Corner Accents */}
      <div className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-[#A68966] z-40 pointer-events-none" />
      <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-[#A68966] z-40 pointer-events-none" />
      <div className="absolute bottom-2 left-2 w-3 h-3 border-b-2 border-l-2 border-[#A68966] z-40 pointer-events-none" />
      <div className="absolute bottom-2 right-2 w-3 h-3 border-b-2 border-r-2 border-[#A68966] z-40 pointer-events-none" />

      {/* HEADER: Sophisticated Dark Brand */}
      <header className="h-24 border-b border-[#2A2A2A] flex items-center justify-between px-6 md:px-12 bg-black/40 backdrop-blur-sm shrink-0">
        <div className="flex flex-col">
          <span className="text-[10px] uppercase tracking-[0.4em] text-[#A68966] font-sans font-bold">Tarin Magabata</span>
          <h1 className="text-xl md:text-2xl italic font-light tracking-tight font-serif flex items-center gap-2">
            Zancen Hikima <span className="text-xs font-sans not-italic text-zinc-500 font-normal">v1.1</span>
          </h1>
        </div>
        <div className="hidden md:flex gap-8 text-[11px] uppercase tracking-widest font-sans opacity-60">
          <span className="hover:text-[#A68966] cursor-help" title="Al'adun Hausa">Al'adu</span>
          <span className="hover:text-[#A68966] cursor-help" title="Fadin Gaskiya">Gaskiya</span>
          <span className="hover:text-[#A68966] cursor-help" title="Zaman Lafiya">Lafiya</span>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        
        {/* ASIDE: Rotation issue banner */}
        <aside className="hidden lg:flex w-14 border-r border-[#2A2A2A] items-center justify-center bg-black/20">
          <span className="rotate-180 [writing-mode:vertical-rl] text-[9px] uppercase tracking-[0.6em] text-[#A68966] opacity-40 font-sans py-4">
            Issue No. 01 — MMXXVI • HIKIMA
          </span>
        </aside>

        {/* LEFT PANE: Directory of wisdom cards */}
        <section className="w-full lg:w-[350px] border-r border-[#2A2A2A] flex flex-col bg-zinc-950/40 shrink-0">
          
          {/* List Search & Filter Area */}
          <div className="p-4 border-b border-[#2A2A2A] flex flex-col gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Nemo zance... (Search proverbs)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#111] text-xs text-zinc-300 border border-[#2A2A2A] rounded-xl pl-9 pr-3 py-2 focus:outline-none focus:border-[#A68966] transition-colors"
                id="search-input"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery("")} 
                  className="absolute right-3 top-2.5 text-zinc-500 hover:text-zinc-300"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Category Filter Pills */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
              <button
                onClick={() => setSelectedCategory("all")}
                className={`px-3 py-1 text-[10px] uppercase tracking-wider rounded-lg border font-sans font-medium whitespace-nowrap transition-all ${
                  selectedCategory === "all"
                    ? "border-[#A68966] bg-[#A68966]/10 text-[#A68966]"
                    : "border-zinc-800 text-zinc-400 hover:text-zinc-200"
                }`}
              >
                Duka (All)
              </button>
              {Object.keys(CATEGORY_LABELS).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 text-[10px] uppercase tracking-wider rounded-lg border font-sans font-medium whitespace-nowrap transition-all ${
                    selectedCategory === cat
                      ? "border-[#A68966] bg-[#A68966]/10 text-[#A68966]"
                      : "border-zinc-800 text-zinc-400 hover:text-zinc-200"
                  }`}
                  title={CATEGORY_LABELS[cat]}
                >
                  {cat.split(" ")[0]}
                </button>
              ))}
            </div>
          </div>

          {/* Wisdom list scroll area */}
          <div className="flex-1 overflow-y-auto p-2 space-y-2 max-h-[300px] lg:max-h-none">
            {filteredProverbs.length === 0 ? (
              <div className="text-center py-8 text-xs text-zinc-500">
                Ba a sami komai ba (No proverbs found)
              </div>
            ) : (
              filteredProverbs.map((item, index) => {
                const isActive = item.id === selectedProverbId;
                // Double digit formatting like "01", "02"
                const formatNum = String(index + 1).padStart(2, "0");

                return (
                  <div
                    key={item.id}
                    onClick={() => setSelectedProverbId(item.id)}
                    className={`group relative p-3.5 rounded-xl border text-left cursor-pointer transition-all duration-200 ${
                      isActive
                        ? "bg-[#111111] border-[#A68966]/50 shadow-md shadow-amber-950/10"
                        : "bg-transparent border-transparent hover:bg-zinc-900/40 hover:border-zinc-800/60"
                    }`}
                    id={`proverb-item-${item.id}`}
                  >
                    <div className="flex items-start gap-3">
                      {/* Big Roman or Arabic Index Number */}
                      <span className={`text-xl font-sans font-black leading-none ${isActive ? 'text-[#A68966]/80' : 'text-[#2A2A2A] group-hover:text-zinc-700'}`}>
                        {formatNum}
                      </span>
                      
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs md:text-sm leading-relaxed truncate font-serif ${isActive ? "text-[#EAE6E1]" : "text-zinc-400 group-hover:text-zinc-300"}`}>
                          {item.proverb}
                        </p>
                        <p className="text-[10px] text-zinc-500 truncate font-sans mt-1">
                          {item.translation}
                        </p>
                      </div>

                      {/* Delete icon for generated custom entries */}
                      {item.isCustom && (
                        <button
                          onClick={(e) => handleDeleteProverb(item.id, e)}
                          className="text-zinc-600 hover:text-red-400 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                          title="Hafce wannan (Delete)"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Left Footer utility buttons */}
          <div className="p-3 border-t border-[#2A2A2A] flex justify-between gap-2 bg-black/20">
            <button
              onClick={() => setShowAddModal(true)}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold bg-[#A68966]/15 hover:bg-[#A68966]/25 text-[#A68966] border border-[#A68966]/20 transition-all"
              id="btn-add-modal"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Zayyana Nawa (Add Mine)</span>
            </button>
            
            <button
              onClick={handleResetDefaults}
              className="p-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-zinc-200 transition-all"
              title="Mayar da na asali (Reset to defaults)"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>

        {/* CENTER PANE: Active visual card & interpretation */}
        <section className="flex-1 flex flex-col p-4 md:p-8 lg:p-12 overflow-y-auto">
          <div className="max-w-3xl mx-auto w-full space-y-8">
            
            {activeProverb ? (
              <>
                {/* Active selection index info */}
                <div className="flex items-center gap-2">
                  <span className="text-xs font-sans font-semibold text-[#A68966]">DUNIYAR HIKIMA</span>
                  <div className="h-[1px] w-12 bg-[#A68966]/40" />
                  <span className="text-[11px] font-mono text-zinc-500 uppercase">{activeProverb.category}</span>
                </div>

                {/* Main Visual Wisdom Card with play audio and actions built in */}
                <WisdomCard
                  proverb={activeProverb}
                  style={cardStyle}
                  onExplain={handleExplainProverb}
                  isExplaining={isExplaining}
                />

                {/* AI Explanation / Tafsir Panel */}
                <AnimatePresence mode="wait">
                  {(explanation || isExplaining || explainError) && (
                    <motion.div
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      className="border border-[#2A2A2A] rounded-2xl bg-[#111111]/80 backdrop-blur-sm p-6 overflow-hidden relative"
                      id="ai-explanation-panel"
                    >
                      <div className="flex items-center justify-between border-b border-[#2A2A2A] pb-3 mb-4">
                        <div className="flex items-center gap-2">
                          <BookOpen className="w-4 h-4 text-[#A68966]" />
                          <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-widest font-sans">
                            Tafsir da Ma'ana (AI Deep Interpretation)
                          </h3>
                        </div>
                        {isExplaining && (
                          <span className="text-[11px] font-mono text-[#A68966] animate-pulse">
                            Ana bincike...
                          </span>
                        )}
                      </div>

                      {isExplaining ? (
                        <div className="space-y-3 py-4">
                          <div className="h-4 bg-zinc-900 rounded animate-pulse w-3/4" />
                          <div className="h-4 bg-zinc-900 rounded animate-pulse w-5/6" />
                          <div className="h-4 bg-zinc-900 rounded animate-pulse w-2/3" />
                          <div className="h-4 bg-zinc-900 rounded animate-pulse w-1/2" />
                        </div>
                      ) : explainError ? (
                        <div className="text-sm text-red-400 py-2 flex items-center gap-2">
                          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                          <span>{explainError}</span>
                        </div>
                      ) : (
                        <div className="prose prose-invert max-w-none text-xs md:text-sm leading-relaxed text-zinc-300 whitespace-pre-line font-sans space-y-4">
                          {explanation}
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            ) : (
              <div className="text-center py-20 text-zinc-500">
                Ba a zabi zance ba. Da fatan za a zabi daya a gefe.
              </div>
            )}
          </div>
        </section>

        {/* RIGHT PANE: Style Editor and AI Generator Form */}
        <section className="w-full lg:w-[320px] border-t lg:border-t-0 lg:border-l border-[#2A2A2A] p-6 bg-zinc-950/20 flex flex-col gap-6 overflow-y-auto shrink-0">
          
          {/* Card Visual Customizer */}
          <CardCustomizer style={cardStyle} onChange={setCardStyle} />

          {/* AI Words of Wisdom Generator */}
          <div className="bg-[#111] p-5 rounded-2xl border border-[#2A2A2A] flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#A68966]" />
              <h3 className="text-xs font-bold text-zinc-200 uppercase tracking-wider font-sans">Kera Sabon Zance (AI Generator)</h3>
            </div>
            <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">
              Shigar da ma'ana ko jigo don kera sabon karin magana ko zancen hikima na musamman ta hanyar amfani da Gemini.
            </p>

            <form onSubmit={handleGenerateProverb} className="flex flex-col gap-3">
              <input
                type="text"
                placeholder="Misali: Gaskiya, Hakuri, So, Amana..."
                value={generationTopic}
                onChange={(e) => setGenerationTopic(e.target.value)}
                className="w-full bg-black text-xs text-zinc-300 border border-[#2A2A2A] rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#A68966] transition-colors"
                id="topic-input"
                required
              />
              
              <button
                type="submit"
                disabled={isGenerating || !generationTopic.trim()}
                className="w-full py-2 px-4 rounded-xl text-xs font-semibold bg-[#A68966] hover:bg-[#bba07a] text-zinc-950 transition-all shadow-md flex items-center justify-center gap-1.5 disabled:opacity-50"
                id="btn-generate-ai"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Ana kera zance...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Kera Zance (Generate)</span>
                  </>
                )}
              </button>
            </form>

            {generationError && (
              <div className="text-xs text-red-400 bg-red-950/20 border border-red-950 p-2 rounded-lg font-sans">
                {generationError}
              </div>
            )}
          </div>

          {/* Minimal Cultural Context Quote Box */}
          <div className="p-5 rounded-2xl border border-[#2A2A2A] bg-zinc-900/10 flex flex-col justify-between">
            <p className="text-xs italic leading-relaxed text-[#A68966] font-serif">
              "Hikima ita ce babban taska wanda kowa ke nema, amma kadan ne ke samun hanyar bude shi."
            </p>
            <div className="h-10 w-10 border border-[#A68966]/30 flex items-center justify-center rounded-full self-end mt-4">
              <div className="h-1.5 w-1.5 bg-[#A68966] rounded-full animate-pulse" />
            </div>
          </div>
        </section>

      </div>

      {/* FOOTER: Static signature */}
      <footer className="h-14 border-t border-[#2A2A2A] flex items-center justify-between px-6 md:px-12 text-[11px] text-zinc-500 font-sans shrink-0 bg-black/50">
        <div className="flex gap-6">
          <span>Takenmu: <strong className="text-zinc-400">Fadin Gaskiya</strong></span>
          <span className="hidden sm:inline">Kano, Nigeria</span>
        </div>
        <div>
          <span>Powered by Gemini 3.5 & AI Studio</span>
        </div>
      </footer>

      {/* MODAL: Custom Proverb Creator */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-zinc-950 border border-[#2A2A2A] rounded-2xl w-full max-w-lg p-6 relative shadow-2xl"
              id="add-custom-modal"
            >
              <button
                onClick={() => setShowAddModal(false)}
                className="absolute right-4 top-4 text-zinc-500 hover:text-zinc-300 p-1"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2 border-b border-[#2A2A2A] pb-3 mb-5">
                <Feather className="w-5 h-5 text-[#A68966]" />
                <h3 className="text-sm font-bold text-zinc-100 uppercase tracking-wider font-sans">
                  Rubuta Naka Zancen (Add Custom Proverb)
                </h3>
              </div>

              <form onSubmit={handleAddCustomProverb} className="space-y-4 font-sans text-xs">
                {/* Proverb Text */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-zinc-400 uppercase tracking-wider font-semibold">Zancen Hikima (Hausa Proverb)</label>
                  <textarea
                    required
                    placeholder="E.g., Zaman lafiya ya fi zama dan sarki."
                    value={customProverbText}
                    onChange={(e) => setCustomProverbText(e.target.value)}
                    className="w-full bg-[#111] text-zinc-200 border border-[#2A2A2A] rounded-xl px-3.5 py-2 focus:outline-none focus:border-[#A68966] h-20"
                  />
                </div>

                {/* English Translation */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-zinc-400 uppercase tracking-wider font-semibold">Fassarar Turanci (English Translation)</label>
                  <input
                    type="text"
                    placeholder="E.g., Peace is better than being a prince's son."
                    value={customTranslation}
                    onChange={(e) => setCustomTranslation(e.target.value)}
                    className="w-full bg-[#111] text-zinc-200 border border-[#2A2A2A] rounded-xl px-3.5 py-2 focus:outline-none focus:border-[#A68966]"
                  />
                </div>

                {/* Reflection */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-zinc-400 uppercase tracking-wider font-semibold">Karin Bayani / Ma'ana (Brief Meaning)</label>
                  <input
                    type="text"
                    placeholder="E.g., True wealth is not in status, but in living a peaceful life."
                    value={customReflection}
                    onChange={(e) => setCustomReflection(e.target.value)}
                    className="w-full bg-[#111] text-zinc-200 border border-[#2A2A2A] rounded-xl px-3.5 py-2 focus:outline-none focus:border-[#A68966]"
                  />
                </div>

                {/* Category Select */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-zinc-400 uppercase tracking-wider font-semibold">Rukuni (Category)</label>
                  <select
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    className="w-full bg-[#111] text-zinc-200 border border-[#2A2A2A] rounded-xl px-3.5 py-2 focus:outline-none focus:border-[#A68966]"
                  >
                    {Object.keys(CATEGORY_LABELS).map((cat) => (
                      <option key={cat} value={cat}>
                        {CATEGORY_LABELS[cat]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="pt-4 border-t border-[#2A2A2A] flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="py-2 px-4 rounded-xl border border-[#2A2A2A] hover:bg-zinc-900 text-zinc-400 transition-colors"
                  >
                    Soke (Cancel)
                  </button>
                  <button
                    type="submit"
                    className="py-2 px-5 rounded-xl font-bold bg-[#A68966] hover:bg-[#bba07a] text-zinc-950 transition-colors shadow-lg"
                  >
                    Ajiye (Save Proverb)
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
