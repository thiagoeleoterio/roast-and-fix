"use client";

import { useEffect, useState } from "react";

interface RoastCardProps {
  text: string;
  lang: "pt" | "en";
}

const ROAST_SCORES = [
  { min: 0, emoji: "😏", label: { pt: "Leve", en: "Mild" }, color: "text-yellow-400" },
  { min: 200, emoji: "🔥", label: { pt: "Picante", en: "Spicy" }, color: "text-orange-400" },
  { min: 400, emoji: "💀", label: { pt: "Destrutivo", en: "Destructive" }, color: "text-red-400" },
  { min: 600, emoji: "☢️", label: { pt: "Nuclear", en: "Nuclear" }, color: "text-red-500" },
];

function getScore(text: string) {
  const len = text.length;
  const exclamation = (text.match(/!/g) || []).length;
  const score = Math.min(100, Math.floor((len / 10) + (exclamation * 5)));
  const tier = ROAST_SCORES.filter((t) => len >= t.min).pop() || ROAST_SCORES[0];
  return { score, tier };
}

export default function RoastCard({ text, lang }: RoastCardProps) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);
  const { score, tier } = getScore(text);

  useEffect(() => {
    setDisplayed("");
    setDone(false);
    let i = 0;
    const interval = setInterval(() => {
      if (i < text.length) {
        setDisplayed(text.slice(0, i + 1));
        i++;
      } else {
        setDone(true);
        clearInterval(interval);
      }
    }, 12);

    return () => clearInterval(interval);
  }, [text]);

  return (
    <div className="relative w-full rounded-2xl bg-gradient-to-br from-red-950/80 to-red-900/40 border border-red-800/50 p-6 shadow-lg shadow-red-900/20 overflow-hidden">
      {/* Score Bar */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{tier.emoji}</span>
          <div>
            <h3 className="text-red-300 font-bold text-sm uppercase tracking-wider">
              {lang === "pt" ? "Roast" : "Roast"}
            </h3>
            <p className={`text-xs font-medium ${tier.color}`}>
              {tier.label[lang]} • {score}/100
            </p>
          </div>
        </div>

        {/* Score Ring */}
        <div className="relative w-14 h-14">
          <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
            <circle cx="28" cy="28" r="24" fill="none" stroke="rgba(239,68,68,0.2)" strokeWidth="4" />
            <circle
              cx="28"
              cy="28"
              r="24"
              fill="none"
              stroke="#ef4444"
              strokeWidth="4"
              strokeDasharray={`${(score / 100) * 150.8} 150.8`}
              strokeLinecap="round"
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-white font-bold text-sm">
            {score}
          </span>
        </div>
      </div>

      {/* Text */}
      <div className="text-zinc-200 leading-relaxed whitespace-pre-wrap text-[15px]">
        {displayed}
        {!done && (
          <span className="inline-block w-0.5 h-5 bg-red-400 ml-0.5 animate-pulse align-text-bottom" />
        )}
      </div>

      {/* Decorations */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 rounded-full blur-3xl" />
      <div className="absolute -bottom-4 -left-4 w-24 h-24 bg-orange-500/5 rounded-full blur-2xl" />
    </div>
  );
}
