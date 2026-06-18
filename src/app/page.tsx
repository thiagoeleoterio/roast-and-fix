"use client";

import { useState } from "react";
import ImageUpload from "@/components/ImageUpload";
import RoastCard from "@/components/RoastCard";
import SolutionCard from "@/components/SolutionCard";
import ShareButtons from "@/components/ShareButtons";

const UI = {
  pt: {
    title1: "Roast",
    title2: "Fix",
    subtitle: "Descubra por que suas fotos são péssimas.",
    roastBtn: "Destruir Minha Foto",
    analyzing: "Analisando...",
    tryAnother: "Testar outra foto",
    error: "Erro ao gerar roast. Tente novamente.",
    footer: "Feito com ☕ e humor",
    powered: "Powered by Gemini AI",
  },
  en: {
    title1: "Roast",
    title2: "Fix",
    subtitle: "Find out why your photos are terrible.",
    roastBtn: "Destroy My Photo",
    analyzing: "Analyzing...",
    tryAnother: "Try another photo",
    error: "Failed to generate roast. Try again.",
    footer: "Made with ☕ and humor",
    powered: "Powered by Gemini AI",
  },
} as const;

export default function Home() {
  const [image, setImage] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>("image/jpeg");
  const [roast, setRoast] = useState("");
  const [solution, setSolution] = useState("");
  const [loading, setLoading] = useState(false);
  const [paid, setPaid] = useState(false);
  const [lang, setLang] = useState<"pt" | "en">("pt");
  const [error, setError] = useState("");

  const t = UI[lang];

  const handleImageSelect = (base64: string, mime: string) => {
    setImage(base64);
    setMimeType(mime);
    setRoast("");
    setSolution("");
    setPaid(false);
    setError("");
  };

  const handleRoast = async () => {
    if (!image) return;

    setLoading(true);
    setError("");
    setRoast("");
    setSolution("");
    setPaid(false);

    try {
      const res = await fetch("/api/roast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image, mimeType, lang }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || t.error);
      }

      setRoast(data.roast);
      setSolution(data.solution);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : t.error;
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setImage(null);
    setRoast("");
    setSolution("");
    setPaid(false);
    setError("");
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <div className="mx-auto max-w-2xl px-4 py-12 sm:py-20">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
            <span className="bg-gradient-to-r from-red-500 via-orange-400 to-yellow-400 bg-clip-text text-transparent">
              {t.title1}
            </span>
            <span className="text-zinc-400 mx-2">&</span>
            <span className="bg-gradient-to-r from-green-400 to-emerald-500 bg-clip-text text-transparent">
              {t.title2}
            </span>
          </h1>
          <p className="text-zinc-500 mt-3 text-lg">{t.subtitle}</p>
        </div>

        {/* Language Toggle */}
        <div className="flex justify-center mb-6">
          <div className="bg-zinc-900 rounded-xl p-1 flex gap-1 border border-zinc-800">
            <button
              onClick={() => setLang("pt")}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                lang === "pt"
                  ? "bg-zinc-700 text-white"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              🇧🇷 PT
            </button>
            <button
              onClick={() => setLang("en")}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                lang === "en"
                  ? "bg-zinc-700 text-white"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              🇺🇸 EN
            </button>
          </div>
        </div>

        {/* Upload */}
        <div className="mb-8">
          <ImageUpload onImageSelect={handleImageSelect} lang={lang} />
        </div>

        {/* Generate Button */}
        {image && !roast && (
          <button
            onClick={handleRoast}
            disabled={loading}
            className="w-full bg-red-600 hover:bg-red-500 disabled:bg-red-900 disabled:cursor-not-allowed text-white font-bold py-4 px-6 rounded-2xl transition-all duration-200 text-lg shadow-lg shadow-red-900/30 hover:shadow-red-800/40"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-3">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                {t.analyzing}
              </span>
            ) : (
              `🔥 ${t.roastBtn}`
            )}
          </button>
        )}

        {/* Error */}
        {error && (
          <div className="mt-6 bg-red-950/50 border border-red-800 rounded-xl p-4 text-red-300 text-sm">
            {error}
          </div>
        )}

        {/* Results */}
        {roast && (
          <div className="mt-8 space-y-6">
            <RoastCard text={roast} lang={lang} />
            <ShareButtons roastText={roast} lang={lang} />
            <SolutionCard text={solution} paid={paid} onUnlock={() => setPaid(true)} lang={lang} />

            <button
              onClick={handleReset}
              className="w-full bg-zinc-900 hover:bg-zinc-800 text-zinc-400 font-medium py-3 px-6 rounded-xl transition-all duration-200 text-sm border border-zinc-800"
            >
              📸 {t.tryAnother}
            </button>
          </div>
        )}

        {/* Footer */}
        <div className="mt-16 text-center text-zinc-700 text-xs">
          <p>
            {t.footer} • {t.powered}
          </p>
        </div>
      </div>
    </div>
  );
}
