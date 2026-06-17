# Roast & Fix — AGENTS.md

> App web viral: IA destrói fotos com humor ácido (roast grátis) + dicas de melhoria (solution paga).

## Stack
- Framework: Next.js 16 (App Router)
- UI: Tailwind CSS v4 (dark mode)
- AI: Google Gemini 1.5 Flash (free tier)
- Hosting: Vercel
- Idiomas: PT-BR + EN

## Convenções
- Arquivos: kebab-case
- Componentes: PascalCase (TypeScript .tsx)
- API routes: .js (plain JS, como pedido)
- Imports: absolutos via @/ alias

## Arquitetura
- State: React useState (client component)
- API: Route Handler POST em /api/roast
- Upload: Canvas-based base64 conversion + compression
- Paywall: placeholder (setPaid true)

## Env vars
- GEMINI_API_KEY (Google AI Studio)

## Recursos
- Repo: https://github.com/thiagoeleoterio/roast-and-fix
- Vercel: https://roast-and-fix.vercel.app
