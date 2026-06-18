"use client";

interface PaywallProps {
  zoouId: string;
  nome: string;
  preview: string;
}

export default function Paywall({ zoouId, nome, preview }: PaywallProps) {
  const handleCheckout = async () => {
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ zoouId, nome }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      window.location.href = data.url;
    } catch {
      alert("Erro ao iniciar pagamento. Tente novamente.");
    }
  };

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="relative">
        <div className="text-lg leading-relaxed text-white/50">
          {preview}
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#0a0a0a]/80 to-[#0a0a0a] backdrop-blur-sm" />
      </div>

      <div className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800">
        <h2 className="text-2xl font-bold mb-2">
          Sua zoação tá pronta! 🔥
        </h2>
        <p className="text-zinc-400 mb-6">
          Desbloqueie a destruição completa por R$ 9,90
        </p>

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
          Desbloquear Agora
        </button>

        <p className="text-zinc-500 text-sm text-center mt-3">
          Pagamento seguro • Garantia de 24h
        </p>
      </div>
    </div>
  );
}
