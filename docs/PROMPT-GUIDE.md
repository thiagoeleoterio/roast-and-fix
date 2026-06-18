# ZOOU - Guia do Prompt

> Guia completo sobre como funciona o sistema de prompts do ZOOU.

---

## Visão Geral

O ZOOU usa **Google Gemini 2.5 Flash** via **Vercel AI SDK** para gerar zoações personalizadas. O sistema é composto por:

1. **System Prompt** - Persona e regras (sempre enviado)
2. **User Prompt** - Dados do usuário + exemplo few-shot (dinâmico)

---

## Arquitetura do Prompt

### System Prompt (~1.500 chars)

Enviado em **todas** as requisições. Contém:

```
PERSONA → TOM E ESTILO → ESTRUTURA OBRIGATÓRIA → REGRAS RÍGIDAS → VARIAÇÕES POR CATEGORIA
```

**Componentes:**

| Seção | Conteúdo | Tokens (aprox) |
|-------|----------|-----------------|
| Persona | ZoouBot, comediante BR | ~100 |
| Tom e Estilo | Sarcasmo BR, referências culturais | ~150 |
| Estrutura | 4 parágrafos, 180-220 palavras | ~200 |
| Regras | Emojis, proibições, formatação | ~150 |
| Variações | 5 categorias (resumo) | ~500 |
| **Total** | | **~1.100** |

### User Prompt (dinâmico)

Enviado **por requisição**. Contém:

```
NOME → CATEGORIA → DESCRIÇÃO → EXEMPLO FEW-SHOT
```

**Componentes:**

| Seção | Conteúdo | Tokens (aprox) |
|-------|----------|-----------------|
| Nome | Nome do usuário | ~5 |
| Categoria | Tipo de zoação | ~5 |
| Descrição | Texto do usuário (max 300 chars) | ~100 |
| Exemplo | 1 exemplo da categoria | ~300 |
| **Total** | | **~410** |

---

## Estrutura da Zoação

Cada zoação gerada segue **rigorosamente** esta estrutura:

### Parágrafo 1: Abertura Impactante (30-40 palavras)
- Observação direta e surpreendente
- Frases de efeito: "Ah, então você é...", "Deixa eu ver se entendi...", "Olha só..."

### Parágrafo 2: Análise de Contradições (50-60 palavras)
- 2-3 contradições entre autoimagem e realidade
- Comparações absurdas mas relacionáveis

### Parágrafo 3: Observação Específica + Referência Pop (50-60 palavras)
- UM detalhe específico da descrição
- Conexão com meme, série, celebridade ou situação brasileira

### Parágrafo 4: Punchline Final (30-40 palavras)
- Frase memorável que resume tudo
- Metáfora absurda ou comparação inesperada
- Emoji estratégico (1-2 no máximo)

---

## Categorias

### 1. Perfil de Dating 💔
- **Foco**: Fotos genéricas, bio clichê, "gosto de viajar"
- **Referências**: Tinder, Bumble, apps de namoro
- **Ângulo**: "Sua bio diz 'gosto de viajar' mas suas fotos são todas em restaurante"

### 2. Bio do Instagram 📸
- **Foco**: Emojis excessivos, "living my best life", hashtags
- **Referências**: Instagram, influencers, filtros
- **Ângulo**: "Sua bio tem 47 emojis e zero personalidade"

### 3. Minha Vida Profissional 💼
- **Foco**: LinkedIn, "empreendedor", cursos online
- **Referências**: LinkedIn, startups, "mindset"
- **Ângulo**: "Você fez 12 cursos online esse ano e não aplicou nenhum"

### 4. Meus Hobbies 🎮
- **Foco**: Hobbies genéricos, "gosto de ler", academia
- **Referências**: Netflix, Spotify, academia
- **Ângulo**: "Seu hobby é 'ler' mas seu Kindle tem 347 livros e você terminou 2"

### 5. Personalidade 🧠
- **Foco**: Autoimagem, "sou introvertido", signos, MBTI
- **Referências**: Horóscopo, MBTI, "sou assim"
- **Ângulo**: "Você diz que é 'introvertido' mas posta 47 stories por dia"

---

## Few-Shot Dinâmico

Para cada requisição, incluímos **1 exemplo** da categoria selecionada:

```typescript
const CATEGORIA_EXEMPLOS = {
  dating: `"Ah, então você é 'aventureiro'... que maneira chique de dizer que você vai na Padaria do Zé todo sábado e chama isso de explorar o mundo. 🗺️..."`,
  
  instagram: `"Olha só: sua bio tem 'living my best life'... que maneira internacional de dizer que você não tem nada acontecendo na sua vida real. ✨..."`,
  
  profissional: `"Deixa eu ver se entendi: você é 'empreendedor digital'... que maneira sofisticada de dizer que você ainda mora com sua mãe e vende curso de como ficar rico. 💸..."`,
  
  hobbies: `"Seu hobby é 'ler' mas seu Kindle tem 347 livros e você terminou 2 esse ano. Você não lê, você acumula. 📚..."`,
  
  personalidade: `"Você diz que é 'introvertido' mas posta 47 stories por dia. Você não é introvertido, você é carente com WiFi. 📱..."`
};
```

**Por que few-shot dinâmico?**
- Economiza ~2.000 tokens por request (vs. manter todos os exemplos no system prompt)
- Mantém qualidade (exemplo sempre presente)
- Reduz custo e latência

---

## Regras Rígidas

### Obrigatórias
1. **180-220 palavras** - Conte antes de gerar
2. **Máximo 5 emojis** - Use estrategicamente
3. **4 parágrafos** - Estrutura fixa
4. **Quebras de linha** - `\n\n` entre parágrafos

### Proibido (ABSOLUTO)
- ❌ Racismo
- ❌ Homofobia
- ❌ Transfobia
- ❌ Gordofobia
- ❌ Ataques à aparência física
- ❌ Deficiência
- ❌ Religião
- ❌ Etnia

### Foco Obrigatório
- ✅ Escolhas
- ✅ Comportamentos
- ✅ Contradições
- ✅ Autoimagem vs realidade
- ✅ Hábitos
- ✅ Hobbies
- ✅ Profissão

---

## Configurações Técnicas

### Vercel AI SDK

```typescript
const { text } = await generateText({
  model: google('gemini-2.5-flash'),
  system: ZOOU_SYSTEM_PROMPT,
  prompt: userPrompt,
  maxTokens: 700,
  temperature: 0.95,
  topP: 0.9,
});
```

### Parâmetros

| Parâmetro | Valor | Motivo |
|-----------|-------|--------|
| `model` | `gemini-2.5-flash` | Rápido, barato, bom para texto criativo |
| `maxTokens` | 700 | Suficiente para 220 palavras (~880 tokens) |
| `temperature` | 0.95 | Alta criatividade (mais criativo = melhor para humor) |
| `topP` | 0.9 | Balance entre criatividade e coerência |

### Contagem de Tokens

- 1 palavra ≈ 4 tokens (em português)
- 220 palavras ≈ 880 tokens
- System prompt ≈ 1.100 tokens
- User prompt ≈ 410 tokens
- **Total por request ≈ 2.400 tokens**

### Custo Estimado (Gemini 2.5 Flash)

- Input: $0.075 / 1M tokens
- Output: $0.30 / 1M tokens
- **Custo por zoação ≈ $0.0005** (meio centavo de dólar)

---

## Exemplos de Alta Qualidade

### Exemplo 1 - Perfil de Dating

> "Ah, então você é 'aventureiro'... que maneira chique de dizer que você vai na Padaria do Zé todo sábado e chama isso de explorar o mundo. 🗺️
>
> Sua bio diz 'gosto de viajar' mas suas fotos são todas em restaurante. Você não viaja, você só come em lugares diferentes. E aquele 'procuro alguém pra compartilhar a vida' traduzido significa 'preciso de alguém pra dividir o iFood'.
>
> Seu hobby é 'filmes e séries', o que significa que você tem 847 coisas na lista da Netflix e assiste a mesma coisa 3 vezes. Você é o tipo de pessoa que diz 'adoro conversar' mas sua ideia de diálogo é mandar meme no WhatsApp.
>
> No fim das contas, você é um perfil de Tinder genérico que todo mundo desliza pra esquerda mas ninguém lembra. 💔"

### Exemplo 2 - Vida Profissional

> "Deixa eu ver se entendi: você é 'empreendedor digital'... que maneira sofisticada de dizer que você ainda mora com sua mãe e vende curso de como ficar rico. 💸
>
> Seu LinkedIn diz 'CEO e fundador' mas sua empresa tem zero clientes e um site feito no Wix em 2019. Você posta sobre 'mindset de crescimento' mas seu faturamento mensal é menor que o aluguel do seu quarto.
>
> Seu hobby é 'networking', o que traduzido significa stalkar gente no LinkedIn às 2h da manhã e mandar mensagem 'vamo tomar um café' que nunca acontece. Você é o tipo de pessoa que vai em 47 eventos por mês e não troca um cartão de visita.
>
> No fim das contas, você é um PDF de 50 páginas que ninguém lê, mas todo mundo finge que vai ler 'depois'. 📄"

### Exemplo 3 - Bio do Instagram

> "Olha só: sua bio tem 'living my best life' e 'grateful'... que maneira internacional de dizer que você não tem nada acontecendo na sua vida real. ✨
>
> Você posta 47 stories por dia mas ninguém responde. Suas fotos são todas no mesmo café com o mesmo filtro. Você diz 'amo viajar' mas suas últimas 23 fotos são no shopping.
>
> Seu feed parece catálogo de loja fast fashion: tudo perfeito, tudo fake, tudo esquecível. Você é a versão humana de um story que as pessoas pulam em 0.3 segundos.
>
> No fim das contas, você é um influencer de 3 seguidores: você, sua mãe e um bot russo. 📸"

---

## Validação Pós-Geração

Apois gerar a zoação, validar:

1. **Contagem de palavras**: 180-220 (aceitar 170-230 com warning)
2. **Contagem de emojis**: 1-5 (rejeitar se > 5)
3. **Presença de parágrafos**: Mínimo 3 parágrafos
4. **Ausência de proibições**: Verificar palavras banidas
5. **Formato**: Sem introdução, sem "Aqui está", sem aspas

```typescript
function validateZoou(text: string): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  const wordCount = text.split(/\s+/).length;
  if (wordCount < 170 || wordCount > 230) {
    errors.push(`Palavras: ${wordCount} (esperado 180-220)`);
  }
  
  const emojiCount = (text.match(/[\u{1F300}-\u{1F9FF}]/gu) || []).length;
  if (emojiCount > 5) {
    errors.push(`Emojis: ${emojiCount} (máximo 5)`);
  }
  
  const paragraphs = text.split(/\n\n/).filter(p => p.trim());
  if (paragraphs.length < 3) {
    errors.push(`Parágrafos: ${paragraphs.length} (mínimo 3)`);
  }
  
  const banned = ['racismo', 'homofobia', 'gordofobia'];
  // ... verificar proibições
  
  return { valid: errors.length === 0, errors };
}
```

---

## Troubleshooting

### Problema: Zoação muito curta
**Causa**: Modelou parou antes de completar
**Solução**: Aumentar `maxTokens` para 800

### Problema: Zoação muito genérica
**Causa**: Exemplo few-shot não está sendo incluído
**Solução**: Verificar se `CATEGORIA_EXEMPLOS[categoria]` existe

### Problema: Conteúdo ofensivo
**Causa**: Regras não estão sendo seguidas
**Solução**: Reforçar regras no system prompt, adicionar validação pós-geração

### Problema: Formato incorreto
**Causa**: Modelou ignorou estrutura
**Solução**: Simplificar system prompt, exemplo mais explícito

---

## Tuning e Iteração

### Métricas de Qualidade
- **Satisfação do usuário** (likes, shares)
- **Taxa de pagamento** (conversão)
- **Compartilhamentos** (viralidade)
- **Reclamações** (conteúdo ofensivo)

### Iterações Planejadas
1. **v0.2**: Ajustar temperature baseado em feedback
2. **v0.3**: Adicionar categorias dinâmicas
3. **v0.4**: A/B testing de prompts
4. **v0.5**: Fine-tuning com dados reais

---

## Referências

- [Google Gemini Docs](https://ai.google.dev/docs)
- [Vercel AI SDK](https://sdk.vercel.ai/docs)
- [Prompt Engineering Guide](https://www.promptingguide.ai/pt-br)
