# ZOOU - Convenções do Projeto

## Contexto

Este é o arquivo de convenções do projeto **ZOOU - A IA que te Zoou**.  
Ele sobrescreve as convenções globais quando em conflito.

---

## Comandos de Build/Deploy

```bash
# Desenvolvimento
npm run dev          # Inicia dev server em http://localhost:3000

# Build
npm run build        # Build de produção

# Lint
npm run lint         # Verifica código com ESLint

# Deploy
vercel --prod        # Deploy em produção
vercel               # Deploy preview

# Stripe (webhooks local)
stripe listen --forward-to localhost:3000/api/webhook
```

---

## Convenções de Código

### TypeScript
- Usar `interface` para tipos complexos
- Evitar `any` - usar `unknown` quando necessário
- Tipar props de componentes explicitamente

### React
- Usar `"use client"` apenas quando necessário (interatividade)
- Componentes em arquivos separados em `src/components/`
- Hooks customizados em `src/hooks/`

### Estilos
- Tailwind CSS v4
- Mobile-first (responsivo)
- Utilizar variáveis CSS quando necessário

### Naming
- Arquivos: `camelCase.ts` (libs) ou `PascalCase.tsx` (componentes)
- Funções: `camelCase`
- Interfaces: `PascalCase`
- Constantes: `UPPER_SNAKE_CASE`

---

## Estrutura de Pastas

```
src/
├── app/              # Pages e API routes (App Router)
│   ├── api/          # API routes
│   └── zoou/[id]/    # Página de resultado
├── components/       # Componentes React
├── lib/              # Bibliotecas e utilidades
│   ├── prompts.ts    # System prompts da IA
│   ├── ai.ts         # Cliente IA (Vercel AI SDK)
│   ├── cache.ts      # Upstash Redis
│   ├── stripe.ts     # Cliente Stripe
│   └── analytics.ts  # PostHog
└── hooks/            # Custom React hooks
```

---

## Variáveis de Ambiente

### Obrigatórias
- `GOOGLE_GENERATIVE_AI_API_KEY` - API key do Gemini
- `STRIPE_SECRET_KEY` - Chave secreta Stripe
- `STRIPE_WEBHOOK_SECRET` - Secret do webhook Stripe
- `NEXT_PUBLIC_URL` - URL pública do app
- `UPSTASH_REDIS_REST_URL` - URL Upstash Redis
- `UPSTASH_REDIS_REST_TOKEN` - Token Upstash Redis

### Opcionais
- `NEXT_PUBLIC_POSTHOG_KEY` - Chave PostHog (analytics)

---

## Fluxo de Trabalho

### 1. Implementar feature
1. Criar arquivos necessários
2. Seguir estrutura de pastas
3. Rodar `npm run lint` antes de commitar
4. Testar manualmente (happy path)

### 2. Commit
- Mensagem clara em PT-BR ou inglês
- Exemplo: `feat: adicionar formulário de zoação`

### 3. Deploy
- Push no `main` dispara deploy automático no Vercel
- Verificar em https://zoou.vercel.app

---

## Regras Importantes

1. **Segurança**: Nunca expor chaves de API no client-side
2. **Cache**: TTL de 1h para zoações não pagas
3. **Stripe**: Usar cartão de teste `4242 4242 4242 4242`
4. **Prompt**: Não modificar system prompt sem validação
5. **Mobile**: Todo design é mobile-first

---

## Contato

- **Produtor**: Thiago
- **Email**: thiagoeleoterio@hotmail.com
- **GitHub**: @thiagoeleoterio
