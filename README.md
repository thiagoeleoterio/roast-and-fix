# Roast & Fix

A IA destrói suas fotos com humor ácido e mostra como melhorar.

**Produção:** https://roast-and-fix.vercel.app

## Stack

- **Frontend:** Next.js 16 (App Router) + React 19 + Tailwind CSS v4
- **AI:** Google Gemini 2.5 Flash (free tier)
- **Deploy:** Vercel
- **Idiomas:** PT-BR / EN

## Funcionalidades

- Upload de imagem (drag & drop, clique ou câmera)
- Roast gerado por IA com efeito máquina de escrever
- Score visual (0-100) com tiers: Leve, Picante, Destrutivo, Nuclear
- Paywall: solução bloqueada (R$ 4,99 placeholder)
- Compartilhamento: copiar, Twitter/X, WhatsApp
- Toggle de idioma PT-BR / EN em toda a UI
- Rate limit: 3 req/IP/hora

## Estrutura

```
src/
├── app/
│   ├── api/roast/route.ts     # POST handler + rate limit
│   ├── globals.css             # Dark mode
│   ├── layout.tsx              # SEO + Open Graph
│   └── page.tsx                # UI completa
├── components/
│   ├── ImageUpload.tsx         # Upload + câmera (MediaDevices API)
│   ├── RoastCard.tsx           # Card vermelho + score + typewriter
│   ├── SolutionCard.tsx        # Paywall amarelo → verde
│   └── ShareButtons.tsx        # Copiar, Twitter, WhatsApp
└── lib/
    └── gemini.ts               # Cliente Gemini 2.5 Flash
```

## Setup Local

```bash
# 1. Clonar
git clone https://github.com/thiagoeleoterio/roast-and-fix.git
cd roast-and-fix

# 2. Instalar deps
npm install

# 3. Configurar env
echo "GEMINI_API_KEY=sua-chave-aqui" > .env.local

# 4. Rodar
npm run dev
```

Acesse http://localhost:3000

## Env Vars

| Variável | Descrição |
|----------|-----------|
| `GEMINI_API_KEY` | Chave da API do Google Gemini (AI Studio) |

## Deploy

```bash
# Build
npm run build

# Deploy Vercel
vercel deploy --prod
```

O projeto já está linkado ao Vercel. Push no `main` dispara deploy automático.

## API

### POST /api/roast

```json
// Request
{ "image": "base64...", "mimeType": "image/jpeg", "lang": "pt" }

// Response
{ "roast": "...", "solution": "..." }
```

**Rate limit:** 3 requests por IP por hora (Map em memória).

## Licença

MIT
