"use client";

interface SolutionCardProps {
  text: string;
  paid: boolean;
  onUnlock: () => void;
}

export default function SolutionCard({ text, paid, onUnlock }: SolutionCardProps) {
  if (paid) {
    return (
      <div className="relative w-full rounded-2xl bg-gradient-to-br from-green-950/80 to-green-900/40 border border-green-800/50 p-6 shadow-lg shadow-green-900/20">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-green-400 text-lg">✨</span>
          <h3 className="text-green-300 font-bold text-sm uppercase tracking-wider">
            Solução
          </h3>
        </div>
        <div className="text-zinc-200 leading-relaxed whitespace-pre-wrap">
          {text}
        </div>
        <div className="absolute top-0 right-0 w-20 h-20 bg-green-500/5 rounded-full blur-2xl" />
      </div>
    );
  }

  return (
    <div className="relative w-full rounded-2xl bg-gradient-to-br from-yellow-950/80 to-yellow-900/40 border border-yellow-800/50 p-6 shadow-lg shadow-yellow-900/20 overflow-hidden">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-yellow-400 text-lg">🔒</span>
        <h3 className="text-yellow-300 font-bold text-sm uppercase tracking-wider">
          Solução
        </h3>
      </div>

      <div className="relative">
        <div className="text-zinc-400 leading-relaxed blur-sm select-none pointer-events-none line-clamp-3">
          {text}
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-yellow-950/60 to-yellow-950/95 flex items-center justify-center">
          <button
            onClick={onUnlock}
            className="bg-green-600 hover:bg-green-500 text-white font-bold py-3 px-6 rounded-xl transition-all duration-200 hover:scale-105 shadow-lg shadow-green-900/30 text-sm"
          >
            Desbloquear Solução — R$ 4,99
          </button>
        </div>
      </div>

      <div className="absolute top-0 right-0 w-20 h-20 bg-yellow-500/5 rounded-full blur-2xl" />
    </div>
  );
}
