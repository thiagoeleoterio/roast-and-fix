# ZOOU - A IA que te Zoou 🔥

> **Projeto antigo**: Roast & Fix (análise de fotos)  
> **Novo projeto**: ZOOU (zoações baseadas em texto/descrição)

Descubra o que a IA realmente pensa sobre você em 10 segundos. Zoação personalizada, humor impiedoso, compartilhável.

**Produção:** https://roast-and-fix.vercel.app  
**Status:** ✅ MVP Deployado (v0.1.0)

## Stack

- **Frontend:** Next.js 16 (App Router) + React 19 + Tailwind CSS v4
- **UI:** shadcn/ui
- **AI:** Vercel AI SDK + Google Gemini 2.5 Flash
- **Cache:** Upstash Redis (10k commands/dia free)
- **Pagamentos:** Stripe Checkout (R$ 9,90 pagamento único)
- **Analytics:** PostHog (gratuito até 1M events)
- **Deploy:** Vercel
- **Idioma:** PT-BR (MVP)

## Funcionalidades

### MVP (v0.1.0)
- Formulário 3 campos: nome, categoria, descrição
- 5 categorias: Dating, Instagram, Profissional, Hobbies, Personalidade
- Zoação gerada por IA (180-220 palavras)
- Paywall com preview borrado
- Pagamento via Stripe (R$ 9,90)
- Compartilhamento: WhatsApp, Stories, Download PNG
- Contador social fake
- Depoimentos rotativos
- Timer de urgência

### Futuras Melhorias
- Roast por foto (v0.2.0)
- Suporte EN (v0.3.0)
- Modelo de assinatura (v0.4.0)
- Social features (v0.5.0)
- API pública (v0.6.0)

## Estrutura

```
src/
├── app/
│   ├── api/
│   │   ├── generate-zoou/route.ts   # Gera zoação via IA
│   │   ├── checkout/route.ts        # Cria sessão Stripe
│   │   ├── webhook/route.ts         # Webhook Stripe
│   │   └── zoou/[id]/route.ts       # Busca zoação
│   ├── zoou/[id]/page.tsx           # Página de resultado
│   ├── globals.css
│   ├── layout.tsx                   # SEO + Open Graph
│   └── page.tsx                     # Landing + formulário
├── components/
│   ├── ZoouForm.tsx                 # Formulário 3 campos
│   ├── ZoouResult.tsx               # Card zoação completa
│   ├── Paywall.tsx                  # Box paywall + blur
│   ├── ShareButtons.tsx             # WhatsApp/Download/Copiar
│   ├── ReferralBanner.tsx           # Link de referral
│   └── ExitIntentModal.tsx          # Modal de saída
└── lib/
    ├── prompts.ts                   # System prompts da IA
    ├── ai.ts                        # Cliente Vercel AI SDK
    ├── cache.ts                     # Upstash Redis client
    ├── stripe.ts                    # Cliente Stripe
    └── analytics.ts                 # PostHog wrapper
```

## Setup Local

```bash
# 1. Clonar
git clone https://github.com/thiagoeleoterio/roast-and-fix.git
cd roast-and-fix

# 2. Instalar deps
npm install

# 3. Configurar env
cp .env.example .env.local
# Editar .env.local com suas chaves

# 4. Rodar
npm run dev
```

Acesse http://localhost:3000

## Env Vars

| Variável | Descrição | Onde pegar |
|----------|-----------|------------|
| `GOOGLE_GENERATIVE_AI_API_KEY` | Chave API Google Gemini | [AI Studio](https://aistudio.google.com/apikey) |
| `STRIPE_SECRET_KEY` | Chave secreta Stripe | [Stripe Dashboard](https://dashboard.stripe.com/apikeys) |
| `STRIPE_WEBHOOK_SECRET` | Secret do webhook Stripe | [Stripe Webhooks](https://dashboard.stripe.com/webhooks) |
| `NEXT_PUBLIC_URL` | URL pública do app | `https://roast-and-fix.vercel.app` |
| `NEXT_PUBLIC_POSTHOG_KEY` | Chave PostHog | [PostHog](https://app.posthog.com/project/keys) |
| `UPSTASH_REDIS_REST_URL` | URL Upstash Redis | [Upstash Console](https://console.upstash.com) |
| `UPSTASH_REDIS_REST_TOKEN` | Token Upstash Redis | Upstash Console |

## Setup Stripe

### 1. Criar conta
- Acesse [stripe.com](https://stripe.com) e crie uma conta
- Ative o modo testador (Test Mode)

### 2. Configurar Webhook
- Vá em Developers → Webhooks
- Adicionar endpoint: `https://zoou.vercel.app/api/webhook`
- Eventos: `checkout.session.completed`
- Copie o signing secret para `STRIPE_WEBHOOK_SECRET`

### 3. Testar localmente
```bash
# Instalar Stripe CLI
brew install stripe/stripe-cli/stripe

# Login
stripe login

# Escutar webhooks
stripe listen --forward-to localhost:3000/api/webhook
```

### 4. Testar pagamento
- Cartão de teste: `4242 4242 4242 4242`
- CCV: `123`
- Qualquer data futura

## Setup Upstash Redis

### 1. Criar conta
- Acesse [upstash.com](https://upstash.com) (gratuito)
- Crie um banco Redis

### 2. Copiar credenciais
- Vá em Database → .env.local
- Copie `UPSTASH_REDIS_REST_URL` e `UPSTASH_REDIS_REST_TOKEN`

### 3. Verificar
```bash
curl $UPSTASH_REDIS_REST_URL/PING \
  -H "Authorization: Bearer $UPSTASH_REDIS_REST_TOKEN"
```

## API

### POST /api/generate-zoou

Gera uma nova zoação.

```json
// Request
{
  "nome": "João",
  "categoria": "profissional",
  "descricao": "Sou empreendedor digital, amo viajar e meu hobby é networking"
}

// Response
{
  "id": "abc123",
  "zoou": "Ah, então você é 'empreendedor digital'...",
  "nome": "João",
  "categoria": "profissional"
}
```

### GET /api/zoou/[id]

Busca zoação (completa se pago, truncada se não).

```json
// Response (não pago)
{
  "id": "abc123",
  "zoou": "Ah, então você é 'empreendedor digital'...",
  "isPaid": false
}

// Response (pago)
{
  "id": "abc123",
  "zoou": "Ah, então você é 'empreendedor digital'...(completo)",
  "nome": "João",
  "categoria": "profissional",
  "isPaid": true
}
```

### POST /api/checkout

Cria sessão de pagamento Stripe.

```json
// Request
{
  "zoouId": "abc123",
  "nome": "João"
}

// Response
{
  "url": "https://checkout.stripe.com/..."
}
```

### POST /api/webhook

Webhook do Stripe (chamado automaticamente pelo Stripe).

## Deploy

```bash
# Build
npm run build

# Deploy Vercel
vercel --prod
```

O projeto está linkado ao Vercel. Push no `main` dispara deploy automático.

**Status do Deploy:**
- ✅ Build passando
- ✅ Deploy produção ativo
- ⚠️ Variáveis de ambiente (Stripe, Upstash, PostHog) precisam ser configuradas no painel do Vercel

## Comandos Úteis

```bash
npm run dev          # Desenvolvimento
npm run build        # Build produção
npm run lint         # Verificar código
vercel --prod        # Deploy produção
vercel               # Deploy preview
```

## Roadmap

Ver [ROADMAP.md](./ROADMAP.md) para detalhes completos.

## Licença

MIT
