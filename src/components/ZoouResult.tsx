"use client";

interface ZoouResultProps {
  zoou: string;
  nome: string;
}

export default function ZoouResult({ zoou, nome }: ZoouResultProps) {
  return (
    <div
      id="zoou-card"
      className="zoou-card rounded-3xl p-8 animate-slide-up"
    >
      <p className="text-zinc-400 text-sm mb-2 font-display">
        Zoação de {nome}
      </p>
      <div className="text-lg leading-relaxed whitespace-pre-wrap text-white">
        {zoou}
      </div>
    </div>
  );
}
