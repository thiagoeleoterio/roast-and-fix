"use client";

import { useState, useEffect } from "react";
import ZoouForm from "@/components/ZoouForm";

const DEPOIMENTOS = [
  {
    texto: "Melhor zoação que já recebi. A IA me destruiu com um nível de detalhe absurdo.",
    autor: "@maria_silva",
  },
  {
    texto: "Paguei R$ 9,90 e valeu cada centavo. Minha autoestima nunca esteve tão baixa (em bom sentido).",
    autor: "@pedro_dev",
  },
  {
    texto: "Compartilhei com meus amigos e agora todos querem ser zoados também.",
    autor: "@ana_design",
  },
];

export default function Home() {
  const [socialCount, setSocialCount] = useState(12847);
  const [depoIndex, setDepoIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setSocialCount((prev) => prev + Math.floor(Math.random() * 3) + 1);
    }, 5000 + Math.random() * 10000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setDepoIndex((prev) => (prev + 1) % DEPOIMENTOS.length);
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <div className="mx-auto max-w-2xl px-4 py-12 sm:py-20">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl sm:text-6xl font-extrabold tracking-tight mb-4">
            <span className="bg-gradient-to-r from-orange-500 via-red-500 to-purple-500 bg-clip-text text-transparent">
              ZOOU
            </span>
          </h1>
          <p className="text-xl sm:text-2xl text-zinc-400">
            A IA que te zoou 🔥
          </p>
          <p className="text-zinc-500 mt-2">
            Descubra o que a IA realmente pensa sobre você em 10 segundos
          </p>
        </div>

        {/* Social Counter */}
        <div className="text-center mb-8">
          <p className="text-zinc-500 text-sm">
            Já zoamos{" "}
            <span className="text-white font-bold">
              {socialCount.toLocaleString("pt-BR")}
            </span>{" "}
            pessoas hoje
          </p>
        </div>

        {/* Preview Borrado */}
        <div className="mb-8 relative rounded-2xl overflow-hidden border border-zinc-800">
          <div className="p-6 text-zinc-400 text-sm leading-relaxed blur-sm select-none">
            <p>
              Ah, então você é &apos;empreendedor digital&apos;... que maneira
              sofisticada de dizer que você ainda mora com sua mãe e vende curso
              de como ficar rico. 💸
            </p>
            <p className="mt-4">
              Seu LinkedIn diz &apos;CEO e fundador&apos; mas sua empresa tem
              zero clientes e um site feito no Wix em 2019...
            </p>
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent" />
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-zinc-500 text-sm bg-[#0a0a0a]/80 px-4 py-2 rounded-full">
              🔒 Preview de uma zoação
            </span>
          </div>
        </div>

        {/* Depoimentos */}
        <div className="mb-8 text-center min-h-[80px]">
          <p className="text-zinc-400 text-sm italic">
            &ldquo;{DEPOIMENTOS[depoIndex].texto}&rdquo;
          </p>
          <p className="text-zinc-600 text-xs mt-2">
            — {DEPOIMENTOS[depoIndex].autor}
          </p>
        </div>

        {/* Formulário */}
        <ZoouForm />

        {/* Footer */}
        <div className="mt-16 text-center text-zinc-700 text-xs">
          <p>
            Feito com ☕ e humor • Powered by Gemini AI
          </p>
        </div>
      </div>
    </div>
  );
}
