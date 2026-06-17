"use client";

import { useEffect, useState } from "react";

interface RoastCardProps {
  text: string;
}

export default function RoastCard({ text }: RoastCardProps) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);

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
    <div className="relative w-full rounded-2xl bg-gradient-to-br from-red-950/80 to-red-900/40 border border-red-800/50 p-6 shadow-lg shadow-red-900/20">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-red-400 text-lg">🔥</span>
        <h3 className="text-red-300 font-bold text-sm uppercase tracking-wider">
          Roast
        </h3>
      </div>

      <div className="text-zinc-200 leading-relaxed whitespace-pre-wrap">
        {displayed}
        {!done && (
          <span className="inline-block w-0.5 h-5 bg-red-400 ml-0.5 animate-pulse align-text-bottom" />
        )}
      </div>

      <div className="absolute top-0 right-0 w-20 h-20 bg-red-500/5 rounded-full blur-2xl" />
    </div>
  );
}
