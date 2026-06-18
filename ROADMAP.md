# ZOOU - Roadmap de Implementação

> **Projeto**: ZOOU - A IA que te Zoou 🔥  
> **Versão atual**: MVP (v0.1.0)  
> **Última atualização**: 2025-01-XX  
> **Status**: Em desenvolvimento

---

## Visão Geral

O ZOOU é um app mobile-first que gera análises humorísticas ("zoações") sobre perfis de redes sociais ou situações do usuário, usando IA generativa. Modelo de monetização: pagamento único de R$ 9,90.

---

## Fase 1: Infraestrutura e Configuração

**Status**: ⏳ Pendente  
**Duração estimada**: 1-2h  
**Dependências**: Nenhuma

### Tarefas

- [ ] Atualizar `package.json`:
  - Renomear para `"name": "zoou"`
  - Adicionar dependências: `@ai-sdk/google`, `ai`, `stripe`, `html2canvas`, `posthog-js`, `@upstash/redis`, `canvas-confetti`
  - Adicionar devDependencies: `@types/canvas-confetti`
- [ ] Criar `tailwind.config.ts`:
  - Cores: `primary-500: #FF6B35`, `primary-600: #F7931E`, `purple-900`
  - Fonte: `Space Grotesk` (display), `Inter` (sans)
  - Animações: `pulse`, `fadeIn`, `confetti`
- [ ] Atualizar `src/app/globals.css`:
  - Animações customizadas CSS
  - Estilos para blur, gradients
- [ ] Atualizar `.env.local`:
  - `GOOGLE_GENERATIVE_AI_API_KEY`
  - `STRIPE_SECRET_KEY`
  - `STRIPE_WEBHOOK_SECRET`
  - `NEXT_PUBLIC_URL=https://zoou.vercel.app`
  - `NEXT_PUBLIC_POSTHOG_KEY`
  - `UPSTASH_REDIS_REST_URL`
  - `UPSTASH_REDIS_REST_TOKEN`
- [ ] Remover dependências não utilizadas (se houver)

### Entregáveis
- [ ] Projeto compila sem erros
- [ ] `npm run dev` funciona

---

## Fase 2: Bibliotecas (lib/)

**Status**: ⏳ Pendente  
**Duração estimada**: 2-3h  
**Dependências**: Fase 1

### Tarefas

#### 2.1 `src/lib/prompts.ts`
- [ ] Criar `ZOOU_SYSTEM_PROMPT` (~1.500 chars):
  - Persona: ZoouBot
  - Tom: sarcasmo BR, sem crueldade
  - Estrutura: 4 parágrafos (180-220 palavras)
  - Regras: máximo 5 emojis, proibições de conteúdo
  - Variações: 5 categorias (Dating, Instagram, Profissional, Hobbies, Personalidade)
- [ ] Criar `generateZoouPrompt(nome, categoria, descricao)`:
  - Retorna user prompt formatado
  - Inclui 1 exemplo da categoria (few-shot dinâmico)
- [ ] Criar `CATEGORIA_EXEMPLOS` (exemplos por categoria para few-shot)

#### 2.2 `src/lib/ai.ts`
- [ ] Configurar `createGoogleGenerativeAI` com API key
- [ ] Exportar `generateZoou(userPrompt)`:
  - Modelo: `gemini-2.5-flash`
  - System: `ZOOU_SYSTEM_PROMPT`
  - Temperature: 0.95
  - TopP: 0.9
  - MaxTokens: 700

#### 2.3 `src/lib/cache.ts`
- [ ] Configurar Upstash Redis client
- [ ] Criar interface `ZoouData`:
  ```typescript
  interface ZoouData {
    id: string;
    zoou: string;
    nome: string;
    categoria: string;
    isPaid: boolean;
    createdAt: number;
  }
  ```
- [ ] Exportar `getCachedZoou(id: string): Promise<ZoouData | null>`
- [ ] Exportar `setCachedZoou(id: string, data: ZoouData): Promise<void>`
- [ ] Exportar `markAsPaid(id: string): Promise<void>`
- [ ] TTL: 3600 segundos (1 hora)

#### 2.4 `src/lib/stripe.ts`
- [ ] Configurar Stripe SDK com `STRIPE_SECRET_KEY`
- [ ] Exportar instância `stripe`

#### 2.5 `src/lib/analytics.ts`
- [ ] Configurar PostHog (client-side init)
- [ ] Exportar `track(event: string, properties?: Record<string, any>)`

### Entregáveis
- [ ] Todas as funções exportadas funcionam
- [ ] Testes manuais passam

---

## Fase 3: API Routes

**Status**: ⏳ Pendente  
**Duração estimada**: 2-3h  
**Dependências**: Fase 2

### Tarefas

#### 3.1 `src/app/api/generate-zoou/route.ts`
- [ ] POST handler:
  - Validar `nome`, `categoria`, `descricao` (required)
  - Validar `descricao.length <= 300`
  - Gerar `userPrompt` via `generateZoouPrompt()`
  - Chamar `generateZoou(userPrompt)`
  - Gerar `id` via `crypto.randomUUID()`
  - Salvar no Redis via `setCachedZoou()`
  - Track event via `track()`
  - Retornar `{ zoou, id, nome, categoria }`
- [ ] Error handling (500)

#### 3.2 `src/app/api/checkout/route.ts`
- [ ] POST handler:
  - Receber `{ zoouId, nome }`
  - Criar Stripe Checkout Session:
    - `payment_method_types: ['card']`
    - `line_items`: R$ 9,90 (990 cents)
    - `mode: 'payment'`
    - `success_url`: `${NEXT_PUBLIC_URL}/zoou/${zoouId}?paid=true`
    - `cancel_url`: `${NEXT_PUBLIC_URL}/zoou/${zoouId}`
    - `metadata: { zoouId }`
  - Retornar `{ url: session.url }`
- [ ] Error handling (500)

#### 3.3 `src/app/api/webhook/route.ts`
- [ ] POST handler:
  - Verificar assinatura Stripe (`stripe.webhooks.constructEvent`)
  - Evento `checkout.session.completed`:
    - Extrair `zoouId` de `session.metadata`
    - Chamar `markAsPaid(zoouId)`
    - Track event
  - Retornar 200
- [ ] Error handling (400 para assinatura inválida)

#### 3.4 `src/app/api/zoou/[id]/route.ts`
- [ ] GET handler:
  - Extrair `id` da URL
  - Buscar no Redis via `getCachedZoou()`
  - Se não existe: retornar 404
  - Se `isPaid`: retornar zoou completo
  - Se `!isPaid`: retornar apenas primeira frase + `isPaid: false`
- [ ] Error handling (500)

### Entregáveis
- [ ] Fluxo completo funciona: gerar → checkout → webhook → resultado
- [ ] Testes manuais com Stripe sandbox

---

## Fase 4: Componentes UI

**Status**: ⏳ Pendente  
**Duração estimada**: 3-4h  
**Dependências**: Fase 3

### Tarefas

#### 4.1 `src/components/ZoouForm.tsx`
- [ ] Formulário controlled com 3 campos:
  - Nome (input text, required)
  - Categoria (grid de botões com ícones, required)
  - Descrição (textarea, maxLength 300, required)
- [ ] Loading state com mensagens rotativas (1.5s interval):
  - "Analisando suas escolhas duvidosas..."
  - "Consultando o horóscopo reverso..."
  - "Preparando a verdade nua e crua..."
  - "A IA tá rindo de você..."
  - "Quase lá... só mais um pouco de vergonha alheia..."
- [ ] Progress bar animada (4-6s duração artificial)
- [ ] Props: `onSubmit(data: {nome, categoria, descricao})`
- [ ] Botão CTA: "Me Zoa Agora 🔥" (gradiente laranja/vermelho)

#### 4.2 `src/components/ZoouResult.tsx`
- [ ] Card estilizado:
  - Fundo: gradiente roxo/preto/laranja
  - Tipografia: Space Grotesk bold
  - Nome do usuário no topo
  - Zoação formatada com quebras de linha
- [ ] Props: `{zoou: string, nome: string, isPaid: boolean}`

#### 4.3 `src/components/Paywall.tsx`
- [ ] Layout:
  - Preview da zoação (primeira frase)
  - Blur forte no resto (`backdrop-blur-2xl`)
  - Box de paywall:
    - Título: "Sua zoação tá pronta! 🔥"
    - Subtítulo: "Desbloqueie a destruição completa por R$ 9,90"
    - Lista de benefícios com checkmarks
    - Botão: "Desbloquear Agora"
    - Texto: "Pagamento seguro • Garantia de 24h"
    - Timer de urgência (fake, 24h countdown)
- [ ] Props: `{zoouId: string, nome: string, preview: string}`
- [ ] Ao clicar: chamar `/api/checkout` → redirecionar Stripe

#### 4.4 `src/components/ShareButtons.tsx`
- [ ] Botões:
  - "Baixar Imagem" (html2canvas → download PNG 1080x1080)
  - "Compartilhar no WhatsApp" (Web Share API → fallback wa.me)
  - "Compartilhar no Stories" (abre Instagram com imagem)
  - "Copiar Texto" (navigator.clipboard)
- [ ] Props: `{zoouId: string, zoouText: string}`
- [ ] Feedback visual (toast) após cada ação

#### 4.5 `src/components/ReferralBanner.tsx`
- [ ] Banner com link único de referral
- [ ] Texto: "Zoou um amigo? Ganhe R$ 2,00 de crédito"
- [ ] Botão: "Copiar Link"
- [ ] Props: `{zoouId: string}`

#### 4.6 `src/components/ExitIntentModal.tsx`
- [ ] Modal que aparece ao sair da página:
  - Detectar `mouseleave` na janela (desktop)
  - ou `beforeunload` (mobile)
- [ ] Oferta: 10% desconto (cupom)
- [ ] Props: `{onClose: () => void}`
- [ ] Não mostrar novamente (localStorage)

### Entregáveis
- [ ] Todos os componentes renderizam
- [ ] Responsivo (mobile-first)
- [ ] Animações funcionam

---

## Fase 5: Páginas

**Status**: ⏳ Pendente  
**Duração estimada**: 2-3h  
**Dependências**: Fase 4

### Tarefas

#### 5.1 `src/app/layout.tsx`
- [ ] Atualizar metadata:
  - Title: "ZOOU - A IA que te Zoou 🔥"
  - Description: "Descubra o que a IA realmente pensa sobre você em 10 segundos"
  - OpenGraph + Twitter cards
- [ ] Fonte: Space Grotesk (display) + Inter (sans)
- [ ] Viewport: `width=device-width, initialScale=1, maximumScale=1`

#### 5.2 `src/app/page.tsx` (Landing)
- [ ] Hero:
  - Título: "A IA que te zoou 🔥"
  - Subtítulo: "Descubra o que a IA realmente pensa sobre você em 10 segundos"
- [ ] Contador social:
  - "Já zoamos 12.847 pessoas hoje"
  - Incrementa fake a cada 5-15s
- [ ] Preview borrado:
  - Zoação anterior com `backdrop-blur-xl`
  - Gatilho de curiosidade
- [ ] Formulário: componente `ZoouForm`
- [ ] Depoimentos:
  - 3 depoimentos fake rotativos (4s)
  - Ex: "Melhor zoação que já recebi - @maria_silva"
- [ ] Footer: "Feito com ☕ e humor • Powered by Gemini AI"

#### 5.3 `src/app/zoou/[id]/page.tsx` (Resultado)
- [ ] Buscar zoou via `/api/zoou/[id]`
- [ ] Se `isPaid`:
  - `ZoouResult` (zoação completa)
  - `ShareButtons`
  - `ReferralBanner`
  - CTA: "Zoar outro amigo"
- [ ] Se `!isPaid`:
  - `Paywall` com preview
- [ ] Se `?paid=true` (após checkout):
  - Confetti animation
  - Mostrar zoação completa
- [ ] Loading state
- [ ] Error state (404)

### Entregáveis
- [ ] Landing page completa
- [ ] Fluxo de resultado funciona
- [ ] Responsivo

---

## Fase 6: Extras e Otimizações

**Status**: ⏳ Pendente  
**Duração estimada**: 2-3h  
**Dependências**: Fase 5

### Tarefas

#### 6.1 Confetti
- [ ] Instalar `canvas-confetti`
- [ ] Animar após pagamento confirmado

#### 6.2 Download PNG
- [ ] Usar `html2canvas` para capturar card
- [ ] Gerar imagem 1080x1080
- [ ] Trigger download

#### 6.3 Timer de Urgência
- [ ] Countdown 24h (persiste em localStorage)
- [ ] Reset a cada nova zoação

#### 6.4 Limpeza de Cache
- [ ] Cron job ou cleanup periódico (Upstash TTL cuida disso)
- [ ] Monitorar uso do free tier (10k commands/dia)

#### 6.5 Analytics Avançado
- [ ] Track: page views, form submissions, conversions
- [ ] Track: share clicks, download clicks
- [ ] Dashboard PostHog

### Entregáveis
- [ ] Todas as extras funcionam
- [ ] Performance OK

---

## Fase 7: Deploy e Produção

**Status**: ⏳ Pendente  
**Duração estimada**: 1h  
**Dependências**: Fase 6

### Tarefas

- [ ] Deploy no Vercel:
  - `vercel --prod`
  - Configurar envs no painel Vercel
- [ ] Configurar domínio:
  - Temporário: `zoou.vercel.app`
  - Futuro: `zoou.app`
- [ ] Testar fluxo completo em produção:
  - Geração → Checkout → Webhook → Resultado → Share
- [ ] Configurar Stripe Webhook URL:
  - `https://zoou.vercel.app/api/webhook`
- [ ] Monitorar erros:
  - Vercel Logs
  - PostHog
  - Stripe Dashboard

### Entregáveis
- [ ] App funciona em produção
- [ ] Pagamentos funcionam
- [ ] Sem erros críticos

---

## Futuras Melhorias (Pós-MVP)

### v0.2.0 - Roast por Foto
- [ ] Reintegrar sistema de upload de imagem
- [ ] Gemini Vision para análise de foto
- [ ] UI de upload adaptada
- [ ] Roast: foto + descrição (híbrido)

### v0.3.0 - Idioma EN
- [ ] Suporte a inglês
- [ ] System prompt em EN
- [ ] Toggle de idioma na UI
- [ ] Localização de textos

### v0.4.0 - Assinatura
- [ ] Modelo de assinatura (R$ 9,90/mês)
- [ ] X zoações por mês
- [ ] Stripe Subscription
- [ ] Dashboard do usuário

### v0.5.0 - Social Features
- [ ] Ranking de zoações mais compartilhadas
- [ ] Feed público de zoações (anônimas)
- [ ] Upvote/downvote
- [ ] Competir com amigos

### v0.6.0 - Monetização Extra
- [ ] Zoação premium (R$ 19,90) - mais detalhada
- [ ] Zoação de casal (R$ 14,90)
- [ ] Zoação de empresa (R$ 29,90)
- [ ] API pública para desenvolvedores

### v1.0.0 - Escala
- [ ] Supabase para persistência
- [ ] Rate limiting avançado
- [ ] Cache inteligente
- [ ] A/B testing de prompts
- [ ] Multi-tenant

---

## Métricas de Sucesso

| Métrica | Meta MVP | Meta 6 meses |
|---------|----------|--------------|
| Usuários únicos/dia | 100 | 1.000 |
| Zoações geradas/dia | 50 | 500 |
| Taxa de conversão (pago) | 5% | 10% |
| Receita/mês | R$ 500 | R$ 5.000 |
| NPS | > 40 | > 60 |
| Shares por zoação | 0.3 | 0.5 |

---

## Riscos e Mitigações

| Risco | Probabilidade | Impacto | Mitigação |
|-------|---------------|---------|-----------|
| Custo Gemini alto | Média | Alto | MaxTokens limitado, cache, monitoramento |
| Prompt gerar conteúdo ofensivo | Baixa | Crítico | Regras rígidas,moderação, filtros |
| Stripe webhook falhar | Baixa | Alto | Retry logic, logs, alertas |
| Upstash free tier estourar | Média | Médio | Monitorar uso, upgrade se necessário |
| IA retorna formato incorreto | Média | Médio | Validação pós-geração, fallback |

---

## Checklist de Definição de Pronto (DoD)

Para cada fase estar "pronta", precisa:
- [ ] Código escrito e funcional
- [ ] Sem erros de TypeScript
- [ ] ESLint passa (`npm run lint`)
- [ ] Testado manualmente (happy path)
- [ ] Responsivo (mobile-first)
- [ ] Commit realizado
- [ ] Deploy realizado (se aplicável)

---

## Comandos Úteis

```bash
# Desenvolvimento
npm run dev          # Inicia dev server
npm run build        # Build de produção
npm run lint         # Verifica código

# Deploy
vercel --prod        # Deploy em produção
vercel               # Deploy preview

# Stripe
stripe listen --forward-to localhost:3000/api/webhook  # Testar webhooks localmente

# Redis
curl $UPSTASH_REDIS_REST_URL/SET/test "1" -H "Authorization: Bearer $UPSTASH_REDIS_REST_TOKEN"
```

---

## Notas para o Desenvolvedor

1. **Prompt Otimizado**: O system prompt foi otimizado para Gemini 2.5 Flash. Exemplos ficam no user prompt (few-shot dinâmico) para economizar tokens.

2. **Cache Strategy**: Upstash Redis com TTL de 1h. Zoções não pagas são automaticamente limpas.

3. **Stripe Testing**: Usar cartão de teste `4242 4242 4242 4242` no sandbox.

4. **Analytics**: PostHog gratuito até 1M events/mês. Usar com moderação.

5. **Mobile-First**: Todo o CSS é mobile-first. Desktop é enhanced, não required.
