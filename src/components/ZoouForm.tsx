"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

const CATEGORIAS = [
  { value: "dating", label: "Perfil de Dating", icon: "💔" },
  { value: "instagram", label: "Bio do Instagram", icon: "📸" },
  { value: "profissional", label: "Minha Vida Profissional", icon: "💼" },
  { value: "hobbies", label: "Meus Hobbies", icon: "🎮" },
  { value: "personalidade", label: "Personalidade", icon: "🧠" },
];

const LOADING_MESSAGES = [
  "Analisando suas escolhas duvidosas...",
  "Consultando o horóscopo reverso...",
  "Preparando a verdade nua e crua...",
  "A IA tá rindo de você...",
  "Quase lá... só mais um pouco de vergonha alheia...",
];

export default function ZoouForm() {
  const router = useRouter();
  const [nome, setNome] = useState("");
  const [categoria, setCategoria] = useState("");
  const [descricao, setDescricao] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState(LOADING_MESSAGES[0]);

  useEffect(() => {
    if (!loading) return;

    let messageIndex = 0;
    const interval = setInterval(() => {
      messageIndex = (messageIndex + 1) % LOADING_MESSAGES.length;
      setLoadingMessage(LOADING_MESSAGES[messageIndex]);
    }, 1500);

    return () => clearInterval(interval);
  }, [loading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/generate-zoou", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome, categoria, descricao }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      router.push(`/zoou/${data.id}`);
    } catch {
      alert("Erro ao gerar zoação. Tente novamente.");
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-pulse">🔥</div>
          <p className="text-white text-xl font-bold mb-4">{loadingMessage}</p>
          <div className="w-64 h-2 bg-zinc-800 rounded-full overflow-hidden mx-auto">
            <div className="h-full bg-gradient-to-r from-orange-500 to-red-500 animate-pulse w-3/4" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-white font-bold mb-2">
          Como te chamam?
        </label>
        <input
          type="text"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          placeholder="Seu nome"
          required
          className="w-full px-4 py-3 bg-zinc-900 border border-zinc-700 rounded-xl text-white focus:outline-none focus:border-orange-500 transition-colors"
        />
      </div>

      <div>
        <label className="block text-white font-bold mb-2">
          O que vamos zoar?
        </label>
        <div className="grid grid-cols-2 gap-3">
          {CATEGORIAS.map((cat) => (
            <button
              key={cat.value}
              type="button"
              onClick={() => setCategoria(cat.value)}
              className={`p-4 rounded-xl border-2 transition-all ${
                categoria === cat.value
                  ? "border-orange-500 bg-orange-500/10"
                  : "border-zinc-700 bg-zinc-900 hover:border-zinc-600"
              }`}
            >
              <div className="text-3xl mb-1">{cat.icon}</div>
              <div className="text-white text-sm font-semibold">
                {cat.label}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-white font-bold mb-2">
          Descreva-se ou cole sua bio
        </label>
        <textarea
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
          placeholder="Ex: Sou empreendedor digital, amo viajar e meu hobby é networking..."
          required
          maxLength={300}
          rows={4}
          className="w-full px-4 py-3 bg-zinc-900 border border-zinc-700 rounded-xl text-white focus:outline-none focus:border-orange-500 resize-none transition-colors"
        />
        <p className="text-zinc-500 text-sm mt-1">{descricao.length}/300</p>
      </div>

      <button
        type="submit"
        disabled={!nome || !categoria || !descricao}
        className="w-full py-4 bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold text-lg rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed btn-pulse"
      >
        Me Zoa Agora 🔥
      </button>
    </form>
  );
}
