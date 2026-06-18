# ZOOU - Arquitetura Técnica

> Documentação técnica da arquitetura do sistema ZOOU.

---

## Diagrama de Alto Nível

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              CLIENTE (Browser)                              │
│                                                                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐    │
│  │   ZoouForm   │  │ ZoouResult   │  │   Paywall    │  │ShareButtons  │    │
│  │              │  │              │  │              │  │              │    │
│  │  - Nome      │  │  - Zoou      │  │  - Preview   │  │  - WhatsApp  │    │
│  │  - Categoria │  │  - Nome      │  │  - Blur      │  │  - Download  │    │
│  │  - Descrição │  │  - Share     │  │  - CTA       │  │  - Copiar    │    │
│  └──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘    │
│                                                                              │
│                              ┌──────────────┐                               │
│                              │   PostHog    │                               │
│                              │  (Analytics) │                               │
│                              └──────────────┘                               │
└──────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      │ HTTP/HTTPS
                                      ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│                              SERVIDOR (Vercel)                               │
│                                                                              │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │                        API Routes (Edge/Node)                        │   │
│  │                                                                      │   │
│  │  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐   │   │
│  │  │ /api/generate-zoou│  │  /api/checkout   │  │  /api/webhook    │   │   │
│  │  │                  │  │                  │  │                  │   │   │
│  │  │  - Valida input  │  │  - Cria sessão   │  │  - Verifica      │   │   │
│  │  │  - Chama IA      │  │  - Stripe        │  │  - Assinatura    │   │   │
│  │  │  - Salva cache   │  │  - Retorna URL   │  │  - Atualiza      │   │   │
│  │  └──────────────────┘  └──────────────────┘  └──────────────────┘   │   │
│  │                                                                      │   │
│  │  ┌──────────────────┐                                               │   │
│  │  │ /api/zoou/[id]   │                                               │   │
│  │  │                  │                                               │   │
│  │  │  - Busca cache   │                                               │   │
│  │  │  - Retorna dado  │                                               │   │
│  │  └──────────────────┘                                               │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │                          Camada de Serviço                           │   │
│  │                                                                      │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐               │   │
│  │  │   lib/ai.ts  │  │ lib/cache.ts │  │lib/stripe.ts │               │   │
│  │  │              │  │              │  │              │               │   │
│  │  │ Vercel AI    │  │ Upstash      │  │ Stripe SDK   │               │   │
│  │  │ SDK          │  │ Redis        │  │              │               │   │
│  │  └──────────────┘  └──────────────┘  └──────────────┘               │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────────────────────┘
                                      │
                          ┌───────────┼───────────┐
                          │           │           │
                          ▼           ▼           ▼
                    ┌──────────┐ ┌──────────┐ ┌──────────┐
                    │  Gemini  │ │ Upstash  │ │  Stripe  │
                    │   API    │ │  Redis   │ │   API    │
                    │          │ │          │ │          │
                    │ Text Gen │ │  Cache   │ │Payments  │
                    └──────────┘ └──────────┘ └──────────┘
```

---

## Fluxos Principais

### Fluxo 1: Geração de Zoação

```
┌─────────┐     ┌─────────┐     ┌─────────┐     ┌─────────┐     ┌─────────┐
│  Usuário│────▶│  Form   │────▶│  API    │────▶│  IA     │────▶│ Redis   │
│         │     │         │     │         │     │ Gemini  │     │ Cache   │
└─────────┘     └─────────┘     └─────────┘     └─────────┘     └─────────┘
     │               │               │               │               │
     │  Submit       │  POST         │  generateText │  SET          │
     │──────────────▶│──────────────▶│──────────────▶│──────────────▶│
     │               │               │               │               │
     │               │               │               │◀──────────────│
     │               │               │               │  return text  │
     │               │               │◀──────────────│               │
     │               │               │  {id, zoou}   │               │
     │               │◀──────────────│               │               │
     │               │  redirect     │               │               │
     │◀──────────────│  /zoou/{id}   │               │               │
     │               │               │               │               │
```

**Detalhes:**
1. Usuário preenche formulário (nome, categoria, descrição)
2. Frontend POST para `/api/generate-zoou`
3. API valida input (campos obrigatórios, max 300 chars)
4. API gera `userPrompt` via `generateZoouPrompt()`
5. API chama `generateZoou()` (Vercel AI SDK → Gemini)
6. API salva no Redis com TTL 1h
7. API retorna `{id, zoou, nome, categoria}`
8. Frontend redireciona para `/zoou/{id}`

---

### Fluxo 2: Pagamento

```
┌─────────┐     ┌─────────┐     ┌─────────┐     ┌─────────┐     ┌─────────┐
│  Usuário│────▶│ Paywall │────▶│  API    │────▶│ Stripe  │────▶│ Checkout│
│         │     │         │     │checkout │     │   API   │     │  Page   │
└─────────┘     └─────────┘     └─────────┘     └─────────┘     └─────────┘
     │               │               │               │               │
     │  Click        │  POST         │  create       │  redirect     │
     │  "Pagar"      │──────────────▶│──────────────▶│──────────────▶│
     │               │               │               │               │
     │               │               │               │               │
     │               │               │               │◀──────────────│
     │               │               │  session.url  │  Pagamento    │
     │               │◀──────────────│               │  realizado    │
     │               │  {url}        │               │               │
     │◀──────────────│               │               │               │
     │  Redirect     │               │               │               │
     │  Stripe       │               │               │               │
     │               │               │               │               │
```

**Detalhes:**
1. Usuário clica "Desbloquear Agora" no Paywall
2. Frontend POST para `/api/checkout` com `{zoouId, nome}`
3. API cria sessão Stripe Checkout (R$ 9,90)
4. API retorna `{url}` da sessão
5. Frontend redireciona para URL do Stripe
6. Usuário preenche dados de pagamento
7. Stripe processa pagamento
8. Stripe redireciona para `success_url`

---

### Fluxo 3: Webhook Stripe

```
┌─────────┐     ┌─────────┐     ┌─────────┐     ┌─────────┐
│ Stripe  │────▶│  API    │────▶│ Redis   │────▶│ PostHog │
│  API    │     │webhook  │     │ Cache   │     │Analytics│
└─────────┘     └─────────┘     └─────────┘     └─────────┘
     │               │               │               │
     │  POST         │  Verifica     │  UPDATE       │  Track
     │  Event        │  Assinatura   │  isPaid       │  Event
     │──────────────▶│──────────────▶│──────────────▶│
     │               │               │               │
     │               │               │               │
     │               │◀──────────────│               │
     │               │  Success      │               │
     │◀──────────────│               │               │
     │  200 OK       │               │               │
     │               │               │               │
```

**Detalhes:**
1. Stripe envia POST para `/api/webhook`
2. API verifica assinatura (STRIPE_WEBHOOK_SECRET)
3. API processa evento `checkout.session.completed`
4. API extrai `zoouId` de `session.metadata`
5. API chama `markAsPaid(zoouId)` no Redis
6. API track evento no PostHog
7. API retorna 200 OK

---

### Fluxo 4: Visualização de Resultado

```
┌─────────┐     ┌─────────┐     ┌─────────┐     ┌─────────┐
│  Usuário│────▶│ Página  │────▶│  API    │────▶│ Redis   │
│         │     │[id]     │     │ GET     │     │ Cache   │
└─────────┘     └─────────┘     └─────────┘     └─────────┘
     │               │               │               │
     │  Load         │  GET          │  GET          │
     │  /zoou/{id}   │──────────────▶│──────────────▶│
     │               │               │               │
     │               │               │               │
     │               │               │◀──────────────│
     │               │               │  {zoou,       │
     │               │               │   isPaid}     │
     │               │◀──────────────│               │
     │               │  Response     │               │
     │◀──────────────│               │               │
     │  Render       │               │               │
     │  Paywall      │               │               │
     │  ou Result    │               │               │
```

**Detalhes:**
1. Usuário acessa `/zoou/{id}` (após geração ou pagamento)
2. Página faz GET para `/api/zoou/{id}`
3. API busca no Redis
4. API retorna:
   - Se `isPaid`: zoou completo
   - Se `!isPaid`: apenas primeira frase + `isPaid: false`
5. Página renderiza:
   - Se `isPaid`: `ZoouResult` + `ShareButtons`
   - Se `!isPaid`: `Paywall`

---

## Modelos de Dados

### ZoouData (Redis)

```typescript
interface ZoouData {
  id: string;           // UUID único
  zoou: string;         // Zoação completa (180-220 palavras)
  nome: string;         // Nome do usuário
  categoria: string;    // Categoria selecionada
  isPaid: boolean;      // Status do pagamento
  createdAt: number;    // Timestamp de criação (Date.now())
}
```

**Estrutura Redis:**
```
Key: zoou:{id}
Value: JSON.stringify(ZoouData)
TTL: 3600 segundos (1 hora)
```

### CheckoutSession (Stripe)

```typescript
// Request
interface CheckoutRequest {
  zoouId: string;       // ID da zoação
  nome: string;         // Nome do usuário (para exibir no checkout)
}

// Response
interface CheckoutResponse {
  url: string;          // URL da sessão Stripe Checkout
}
```

### WebhookEvent (Stripe)

```typescript
// Evento: checkout.session.completed
interface CheckoutSession {
  id: string;
  metadata: {
    zoouId: string;     // ID da zoação (custom metadata)
  };
  payment_status: string; // "paid"
  amount_total: number;   // 990 (R$ 9,90 em centavos)
}
```

---

## Componentes

### ZoouForm

```
┌─────────────────────────────────────────┐
│              ZoouForm                   │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │ Nome                            │   │
│  │ [input text]                    │   │
│  └─────────────────────────────────┘   │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │ Categoria                       │   │
│  │ [💔 Dating] [📸 Instagram]      │   │
│  │ [💼 Profissional] [🎮 Hobbies]  │   │
│  │ [🧠 Personalidade]             │   │
│  └─────────────────────────────────┘   │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │ Descrição                       │   │
│  │ [textarea max 300 chars]        │   │
│  │ [0/300]                         │   │
│  └─────────────────────────────────┘   │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │ 🔥 Me Zoa Agora                 │   │
│  │ [botão gradiente laranja/verm.] │   │
│  └─────────────────────────────────┘   │
│                                         │
└─────────────────────────────────────────┘
```

**Props:**
```typescript
interface ZoouFormProps {
  onSubmit: (data: {
    nome: string;
    categoria: string;
    descricao: string;
  }) => void;
}
```

---

### Paywall

```
┌─────────────────────────────────────────┐
│              Paywall                    │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │ [Preview da zoação]             │   │
│  │ [blur backdrop-blur-2xl]        │   │
│  │ [opacity-50]                    │   │
│  └─────────────────────────────────┘   │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │ 🔥 Sua zoação tá pronta!        │   │
│  │                                 │   │
│  │ Desbloqueie a destruição        │   │
│  │ completa por R$ 9,90            │   │
│  │                                 │   │
│  │ ✓ Zoação completa 200 palavras  │   │
│  │ ✓ Imagem para compartilhar      │   │
│  │ ✓ Sem marca d'água             │   │
│  │ ✓ Acesso vitalício             │   │
│  │                                 │   │
│  │ [Desbloquear Agora]             │   │
│  │                                 │   │
│  │ Pagamento seguro • Garantia 24h │   │
│  │ Oferta acaba em 23:59           │   │
│  └─────────────────────────────────┘   │
│                                         │
└─────────────────────────────────────────┘
```

**Props:**
```typescript
interface PaywallProps {
  zoouId: string;
  nome: string;
  preview: string;      // Primeira frase da zoação
}
```

---

### ShareButtons

```
┌─────────────────────────────────────────┐
│            ShareButtons                 │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │ 📥 Baixar Imagem                │   │
│  └─────────────────────────────────┘   │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │ 💬 Compartilhar no WhatsApp     │   │
│  └─────────────────────────────────┘   │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │ 📸 Compartilhar no Stories      │   │
│  └─────────────────────────────────┘   │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │ 📋 Copiar Texto                 │   │
│  └─────────────────────────────────┘   │
│                                         │
└─────────────────────────────────────────┘
```

**Props:**
```typescript
interface ShareButtonsProps {
  zoouId: string;
  zoouText: string;
}
```

---

## Stack Técnica

### Frontend
| Tecnologia | Versão | Função |
|------------|--------|--------|
| Next.js | 16 | Framework React (App Router) |
| React | 19 | UI Library |
| Tailwind CSS | 4 | Estilização |
| shadcn/ui | latest | Componentes UI |

### Backend
| Tecnologia | Versão | Função |
|------------|--------|--------|
| Vercel AI SDK | 4.x | Cliente IA |
| @ai-sdk/google | 0.24.x | Provider Gemini |
| Stripe | 14.x | Pagamentos |
| @upstash/redis | 1.x | Cache |

### Analytics
| Tecnologia | Função |
|------------|--------|
| PostHog | Eventos, métricas |

### Infraestrutura
| Tecnologia | Função |
|------------|--------|
| Vercel | Hosting, Serverless |
| Upstash | Redis (serverless) |
| Google AI Studio | API Key Gemini |

---

## Segurança

### Variáveis Sensíveis (nunca no client)
- `GOOGLE_GENERATIVE_AI_API_KEY`
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `UPSTASH_REDIS_REST_TOKEN`

### Variáveis Públicas (client OK)
- `NEXT_PUBLIC_URL`
- `NEXT_PUBLIC_POSTHOG_KEY`

### Validação
- Input sanitizado em cada API route
- Rate limiting por IP (futuro)
- Stripe webhook signature verification

---

## Performance

### Otimizações
1. **Cache Redis**: Zoações salvas por 1h (evita regenerar)
2. **Few-shot dinâmico**: Exemplos no user prompt (economiza tokens)
3. **MaxTokens limitado**: 700 tokens (resposta rápida)
4. **Edge Functions**: API routes rodam no Edge quando possível

### Métricas
- **Time to First Byte (TTFB)**: < 200ms (api)
- **Geração de zoação**: < 3s (IA)
- **Pagamento**: < 5s (Stripe checkout)

### Limites
- **Upstash Free**: 10k commands/dia
- **Gemini Free Tier**: 60 RPM, 1M tokens/dia
- **Stripe**: Sem limite (pagamento por transação)

---

## Monitoramento

### Logs
- Vercel Logs: Erros de API
- Stripe Dashboard: Pagamentos
- PostHog: Eventos de negócio

### Alertas
- Erros 500 em API routes
- Falha no webhook Stripe
- Rate limit do Upstash

---

## Disaster Recovery

### Cenário 1: Upstash cai
- **Impacto**: Zoações não são cacheadas
- **Mitigação**: Regenerar a cada request (mais lento, funciona)

### Cenário 2: Gemini cai
- **Impacto**: Não gera zoações
- **Mitigação**: Mensagem de erro amigável, retry automático

### Cenário 3: Stripe cai
- **Impacto**: Pagamentos falham
- **Mitigação**: Mostrar erro, sugerir tentar depois

---

## Futuras Escalas

### v0.2.0 - Banco de Dados
- Migrar de Redis para Supabase (PostgreSQL)
- Persistência permanente
- Analytics avançado

### v0.3.0 - Multi-tenant
- Suporte a múltiplos idiomas
- Regionalização
- A/B testing

### v1.0.0 - Escala Global
- CDN para assets
- Edge functions globais
- Cache distribuído
