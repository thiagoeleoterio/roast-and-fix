"use client";

interface SolutionCardProps {
  text: string;
  paid: boolean;
  onUnlock: () => void;
  lang: "pt" | "en";
}

export default function SolutionCard({ text, paid, onUnlock, lang }: SolutionCardProps) {
  if (paid) {
    const lines = text.split("\n").filter((l) => l.trim());

    return (
      <div className="relative w-full rounded-2xl bg-gradient-to-br from-green-950/80 to-green-900/40 border border-green-800/50 p-6 shadow-lg shadow-green-900/20 overflow-hidden">
        <div className="flex items-center gap-2 mb-4">
          <span className="text-2xl">✨</span>
          <div>
            <h3 className="text-green-300 font-bold text-sm uppercase tracking-wider">
              {lang === "pt" ? "Solução" : "Solution"}
            </h3>
            <p className="text-green-400/70 text-xs">
              {lang === "pt" ? "3 dicas para melhorar" : "3 tips to improve"}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {lines.map((line, i) => {
            const cleaned = line.replace(/^[\d\.\-\*\•]+[\s]*/, "").trim();
            if (!cleaned) return null;
            return (
              <div
                key={i}
                className="flex items-start gap-3 bg-green-950/40 rounded-xl p-3 border border-green-900/30"
              >
                <span className="flex-shrink-0 w-7 h-7 bg-green-800/60 rounded-lg flex items-center justify-center text-green-300 font-bold text-xs mt-0.5">
                  {i + 1}
                </span>
                <p className="text-zinc-200 text-sm leading-relaxed">{cleaned}</p>
              </div>
            );
          })}
        </div>

        <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/5 rounded-full blur-3xl" />
      </div>
    );
  }

  return (
    <div className="relative w-full rounded-2xl bg-gradient-to-br from-yellow-950/80 to-yellow-900/40 border border-yellow-800/50 p-6 shadow-lg shadow-yellow-900/20 overflow-hidden">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-2xl">🔒</span>
        <div>
          <h3 className="text-yellow-300 font-bold text-sm uppercase tracking-wider">
            {lang === "pt" ? "Solução" : "Solution"}
          </h3>
          <p className="text-yellow-400/70 text-xs">
            {lang === "pt" ? "Trancado" : "Locked"}
          </p>
        </div>
      </div>

      <div className="relative">
        <div className="text-zinc-400 leading-relaxed blur-sm select-none pointer-events-none line-clamp-3 text-sm">
          {text}
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-yellow-950/40 via-yellow-950/80 to-yellow-950/95 flex items-center justify-center">
          <button
            onClick={onUnlock}
            className="bg-green-600 hover:bg-green-500 text-white font-bold py-3 px-6 rounded-xl transition-all duration-200 hover:scale-105 shadow-lg shadow-green-900/30 text-sm"
          >
            {lang === "pt" ? "Desbloquear Solução — R$ 4,99" : "Unlock Solution — $0.99"}
          </button>
        </div>
      </div>

      <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/5 rounded-full blur-3xl" />
    </div>
  );
}
