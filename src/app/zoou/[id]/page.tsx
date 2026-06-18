"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import ShareButtons from "@/components/ShareButtons";

interface ZoouData {
  id: string;
  zoou: string;
  nome: string;
  categoria: string;
  isPaid: boolean;
}

export default function ZoouPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [data, setData] = useState<ZoouData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const searchParams = useSearchParams();
  const paid = searchParams.get("paid") === "true";

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { id } = await params;
        const res = await fetch(`/api/zoou/${id}`);
        const json = await res.json();

        if (!res.ok) throw new Error(json.error);

        setData(json);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Erro ao carregar";
        setError(msg);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [params]);

  const handleCheckout = async () => {
    if (!data) return;

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ zoouId: data.id, nome: data.nome }),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error);

      window.location.href = json.url;
    } catch {
      alert("Erro ao iniciar pagamento. Tente novamente.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a]">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-pulse">🔥</div>
          <p className="text-white text-xl">Carregando...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a]">
        <div className="text-center">
          <div className="text-6xl mb-4">😵</div>
          <p className="text-white text-xl mb-4">{error || "Zoação não encontrada"}</p>
          <Link
            href="/"
            className="text-orange-500 hover:text-orange-400 underline"
          >
            Voltar ao início
          </Link>
        </div>
      </div>
    );
  }

  const showFull = data.isPaid || paid;

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <div className="mx-auto max-w-2xl px-4 py-12 sm:py-20">
        {paid && (
          <div className="mb-8 text-center animate-fade-in">
            <div className="text-6xl mb-4">🎉</div>
            <h1 className="text-3xl font-bold gradient-text">
              Pagamento confirmado!
            </h1>
          </div>
        )}

        <div
          id="zoou-card"
          className="zoou-card rounded-3xl p-8 mb-8 animate-slide-up"
        >
          <p className="text-zinc-400 text-sm mb-2 font-display">
            Zoação de {data.nome}
          </p>
          <div className="text-lg leading-relaxed whitespace-pre-wrap">
            {showFull ? data.zoou : (
              <div className="relative">
                <p>{data.zoou}</p>
                <div className="absolute inset-0 bg-[#0a0a0a]/80 backdrop-blur-2xl flex items-center justify-center rounded-xl">
                  <div className="text-center px-4">
                    <p className="text-xl font-bold mb-2">
                      Sua zoação tá pronta! 🔥
                    </p>
                    <p className="text-zinc-400 mb-4">
                      Desbloqueie a destruição completa
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {showFull ? (
          <div className="space-y-6 animate-fade-in">
            <ShareButtons zoouId={data.id} zoouText={data.zoou} />

            <Link
              href="/"
              className="block text-center text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              Zoar outro amigo →
            </Link>
          </div>
        ) : (
          <div className="space-y-6 animate-slide-up">
            <div className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800">
              <h2 className="text-xl font-bold mb-4">
                Desbloqueie a zoação completa
              </h2>
              <ul className="space-y-3 mb-6">
                {[
                  "Zoação completa de 200 palavras",
                  "Imagem pronta para compartilhar",
                  "Sem marca d'água",
                  "Acesso vitalício",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3 text-zinc-300">
                    <span className="text-green-500">✓</span>
                    {item}
                  </li>
                ))}
              </ul>

              <button
                onClick={handleCheckout}
                className="w-full py-4 bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold text-lg rounded-xl hover:opacity-90 transition-opacity btn-pulse"
              >
                Desbloquear Agora - R$ 9,90
              </button>

              <p className="text-zinc-500 text-sm text-center mt-3">
                Pagamento seguro • Garantia de 24h
              </p>
            </div>

            <Link
              href="/"
              className="block text-center text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              ← Voltar
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
