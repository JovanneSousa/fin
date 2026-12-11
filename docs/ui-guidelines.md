# Diretrizes Rígidas de UI/UX, Design System e Finish Gate — FinControl (`fin`)

> **ATENÇÃO (LEITURA OBRIGATÓRIA PARA DEVS E AGENTES DE IA):**
> Antes de criar ou alterar qualquer página, modal, card, tabela, gráfico ou componente em `src/pages/**`, `src/components/**`, `src/Layouts/**`, `src/styles/**` ou `index.html`, você **DEVE** seguir rigorosamente as regras deste documento.
>
> **Regra de Aplicação (*Ratchet / Boy Scout*):**
> - **Código novo ou alterado no PR:** rigor máximo (`HOLD` automático em violações críticas listadas na Seção 8 e validadas pelo `lint:ui-diff` + `test:ui` + `ai:ui-gate`).
> - **Código legado fora do escopo do PR:** dívidas existentes rastreadas na [Issue #27](https://github.com/JovanneSousa/fin/issues/27) e em `tests/ui/axe-known-debt.json` **não** bloqueiam PRs não relacionados, mas **nunca** devem ser copiadas ou propagadas em novos componentes.

---

## 0. Postura, Identidade Visual e Padrão FinControl

**Atue como um Senior Product Designer, UX Architect e Senior Frontend Engineer especializado em interfaces financeiras de alta legibilidade.**

### Identidade Visual — Refinamento Moderado (FinControl)
- **DNA Verde Calibrado para Acessibilidade:** o **verde** permanece a cor primária da marca (`--brand-primary`), calibrado para atingir **contraste WCAG 2.1 AA (`>= 4.5:1`)** com texto branco em botões e controles.
- **Superfícies Limpas e Hierarquia Contida:** superfícies neutras (`var(--bg-surface)`) com bordas sutis `1px solid var(--border-subtle)`, sombras leves (`--shadow-sm` / `--shadow-md`) e raios consistentes.
- **4 Cards de KPI Separados com Protagonismo Claro:** mantemos o grid de 4 cards separados (`Saldo Atual`, `Receitas`, `Despesas`, `Balanço Mensal`), porém **sem fundos saturados competindo entre si** — todos usam superfície neutra `var(--bg-surface)` + borda `1px`, concentrando a cor semântica no `IconBox`/sinal do valor e destacando `Saldo Atual` como *First-Read*.
- **Zero Estética de Template Externo:** proibido reintroduzir imagens externas de template (`colorlib.com`), gradientes roxo/rosa decorativos em textos/headers, brilho neon de foco (`box-shadow: 0 0 12px`) ou sombras pesadas.
- **Microinterações Sutis:** transições rápidas (`150ms–240ms ease`) respeitando `@media (prefers-reduced-motion: reduce)`.
- **Integridade Funcional 100%:** refatorações visuais nunca podem quebrar fluxos de autenticação, refresh token, cálculo de saldo, filtros/ordenação, paginação ou persistência (`localStorage`/Redux).

### Política de Iconografia (FontAwesome Consistente, Zero Emojis Decorativos)
- **Proibido emojis decorativos** em títulos de página, cards, botões, abas, badges, modais e tabelas.
- Utilize **FontAwesome** (padrão já adotado no projeto) ou SVG linear limpo com `aria-hidden="true"` quando acompanhado de texto.
- **Mapeamento Semântico Obrigatório em Ações:**
  - **Editar:** ícone de Lápis (`faPenToSquare`) — **nunca** usar `faCircleInfo` para abrir edição.
  - **Excluir:** ícone de Lixeira (`faTrashCan`) — **sempre** protegido por modal de confirmação.
  - **Fechar Modal:** ícone `faXmark` / `faClose` em `<button type="button" aria-label="Fechar">` — **nunca** texto literal `"X"`.
- Todo botão *icon-only* precisa obrigatoriamente de `aria-label` e `title` descritivos.

### Política de Microcopy e Idioma
- **100% Português (`pt-BR`):** `<html lang="pt-BR">`, títulos, botões e estados em português consistente (ex.: `"Sair"` em vez de `"Logout"`).
- **Títulos objetivos e sem subtítulos redundantes:** cabeçalhos de página e modal curtos (`1–3` palavras).
- **Zero texto cru sem contexto:** proibido renderizar aspas literais em fallbacks (ex.: `'"Sem categoria"'` -> usar `Sem categoria`) ou placeholders crus como `"pagina de relatórios"`.

---

## 1. Princípios de Gestalt e 10 Heurísticas de Nielsen no FinControl

Toda tela nova ou refatorada deve satisfazer explicitamente os princípios abaixo:

### 1.1. Princípios de Gestalt
1. **Região Comum (*Common Region*):**
   - O **Dashboard** deve explicitar o **contexto temporal ativo** agrupando visualmente os indicadores mensais (`Receitas`, `Despesas`, `Balanço`, `Visão Geral`, `Gastos por categoria`), distinguindo-os claramente do `Saldo Atual` (`"Acumulado"`) e do `Comparativo Mensal` (`3/6/12` meses).
2. **Figura-Fundo (*Figure-Ground*):**
   - Cards de KPI usam `var(--bg-surface)` sobre `var(--bg-app)` com borda `1px`, evitando fundos tintados saturados (`color-mix 20%`).
   - Ações utilitárias do `Header` (como `"Sair"`) usam estilo discreto (*ghost*), nunca botão azul/primário competindo com `+ Novo` ou `Nova Despesa/Receita`.
3. **Proximidade (*Proximity*):**
   - Espaçamento rigoroso em múltiplos de `4px` (`--space-1` a `--space-8`): rótulo próximo ao seu campo (`4px–8px`), separação clara entre campos (`16px`) e entre blocos/seções (`20px–24px`).
   - Mensagens de validação de formulário devem ter altura fluida (`min-height`, nunca `height: 8px` fixo) para não colidir com o campo seguinte.
   - Gráficos (`Recharts`) devem ocupar `width="100%"` do seu container (proibido `width={150}` fixo criando espaços mortos).
4. **Similaridade (*Similarity*):**
   - Controles da mesma família compartilham exatamente o mesmo raio (`--radius-md: 12px` em inputs/botões, `--radius-lg: 16px` em cards/modais, `--radius-pill: 999px` apenas em badges/pills) e o mesmo anel de foco (`:focus-visible`).
5. **Continuidade (*Continuity*):**
   - Barra de busca sempre aberta e estável na toolbar (proibido colapsar em círculo de `32px` deslocando filtros vizinhos).
   - Alinhamento numérico vertical obrigatório com `font-variant-numeric: tabular-nums` em todos os valores `R$`, datas e contadores.

### 1.2. 10 Heurísticas de Nielsen (Checklist Operacional)
- **H1 — Visibilidade do status do sistema:** exibir período ativo no Dashboard, manter resumo `2×2` compacto no mobile em `/transacoes` e tratar explicitamente `loading`, `failed` e `empty` em todos os cards e gráficos.
- **H2 — Correspondência com o mundo real:** `pt-BR` consistente (`"Sair"`, `"Entrar"`, `"Receitas"`, `"Despesas"`), formatação `R$ 1.234,56` e datas em fuso local seguro.
- **H3 — Controle e liberdade do usuário:** todo modal fecha via tecla `Escape`, clique no backdrop e botão fechar com `aria-label`, possuindo `role="dialog"`, `aria-modal="true"` e camada `--z-modal: 1000`.
- **H4 — Consistência e padrões:** ícones universais (`faPenToSquare` / `faTrashCan`), botões primários coerentes com a marca e textos de fallback padronizados.
- **H5 — Prevenção de erros:** toda ação destrutiva exige modal de confirmação; botões de ação em linha devem ter alvo confortável (`>= 36px` desktop / `44px` mobile) e espaçamento seguro (`>= 8px`).
- **H6 — Reconhecimento em vez de memorização:** toggle de colapso da Sidebar sempre visível/acessível por teclado; Bottom Bar mobile exibe ícones + rótulos curtos (`1` palavra) sem misturar configurações de tema na navegação principal.
- **H7 — Flexibilidade e eficiência de uso:** **zero** `<div onClick>` ou `<a onClick>` sem `href` em código novo; todo controle interativo deve ser `<button>` ou `<Link>`/`<a href>` navegável por `Tab`/`Enter`/`Space`.
- **H8 — Estética e design minimalista:** remover ruído decorativo (glow neon, sombras pesadas, ícone `6x` gigante em feedbacks, altura fixa `590px` em `/auth`).
- **H9 — Recuperação de erros:** estados `empty` e `error` devem incluir **1 CTA direto de recuperação** (`Tentar novamente`, `Limpar filtros`, `+ Nova Transação` ou `+ Nova Categoria`).
- **H10 — Ajuda contextual:** critérios não óbvios (como filtros de `"Recorrente"` vs `"Parcelada"`) devem exibir rótulo claro ou micro-tooltip contextual.

---

## 2. Arquitetura Híbrida de Design Tokens e Modo Escuro (`html[data-theme="dark"]`)

O FinControl adota uma arquitetura híbrida em `src/styles/tokens.ts` + `src/styles/theme.ts`:
- As **CSS Custom Properties** são declaradas em `:root, html[data-theme="light"]` e `html[data-theme="dark"]` (injetadas via `GlobalStyle`).
- O `App.tsx` sincroniza o estado Redux (`state.theme.dark`, persistido em `localStorage["theme"]`) com `document.documentElement.dataset.theme`.
- O `DefaultTheme` do Styled Components expõe `theme.tokens.*` apontando para `var(--*)`, permitindo tipagem estrita em TypeScript e leitura direta em CSS/Recharts.

### 2.1. Tokens de Cor (Obrigatórios em Código Novo — Proibido `#hex`/`rgb()` fora de `src/styles/`)

| Token CSS (`theme.tokens.*`) | Papel Semântico | Light (`:root`) | Dark (`html[data-theme="dark"]`) | Contraste WCAG AA |
|---|---|---|---|---|
| `--bg-app` (`bg.app`) | Fundo da aplicação | `#f8fafc` | `#0f1419` | Base |
| `--bg-surface` (`bg.surface`) | Cards, tabelas, modais, header, sidebar | `#ffffff` | `#161d24` | Base superfície |
| `--bg-elevated` (`bg.elevated`) | Hover de linhas, cabeçalhos de tabela, inputs | `#f1f5f9` | `#1f2933` | Separação sutil |
| `--border-subtle` (`border.subtle`) | Bordas `1px` de cards, tabelas e inputs | `#e2e8f0` | `#2d3a48` | Divisão limpa |
| `--border-strong` (`border.strong`) | Bordas em hover/foco neutro | `#cbd5e1` | `#3e4e5e` | Destaque sutil |
| `--text-primary` (`text.primary`) | Títulos, valores `R$`, texto principal (**zero `#000`**) | `#111827` | `#f1f5f9` | `> 14:1` |
| `--text-secondary` (`text.secondary`) | Labels, corpo secundário, células auxiliares | `#475569` | `#cbd5e1` | `> 7:1` |
| `--text-muted` (`text.muted`) | Placeholders, metadados, datas secundárias | `#64748b` | `#94a3b8` | `>= 4.7:1` |
| `--brand-primary` (`brand.primary`) | Botão primário / CTA da marca (texto `#fff`) | `#15803d` | `#15803d` | `5.02:1` c/ `#fff` |
| `--brand-primary-hover` (`brand.primaryHover`) | Hover de botão primário | `#166534` | `#166534` | `6.85:1` c/ `#fff` |
| `--brand-accent` (`brand.accent`) | Acento, aba ativa, ícone destacado em superfície | `#16a34a` | `#22c55e` | `7.10:1` (dark) |
| `--color-income` / `--color-income-soft` | Valores e badges de **Receita** | `#15803d` / `#dcfce7` | `#4ade80` / `rgba(34,197,94,0.16)` | `>= 5.0:1` |
| `--color-expense` / `--color-expense-soft` | Valores, erros e ações de **Despesa/Excluir** | `#dc2626` / `#fee2e2` | `#f87171` / `rgba(239,68,68,0.16)` | `>= 4.8:1` |
| `--color-balance` / `--color-balance-soft` | **Saldo Atual** / informativo | `#0369a1` / `#e0f2fe` | `#38bdf8` / `rgba(56,189,248,0.16)` | `>= 5.7:1` |
| `--color-warning` / `--color-warning-soft` | Alertas e atenções | `#b45309` / `#fef3c7` | `#fbbf24` / `rgba(245,158,11,0.16)` | `>= 5.0:1` |

### 2.2. Tokens de Espaçamento, Forma, Sombra e Camadas (`z-index`)
- **Espaçamento:** `--space-1: 4px`, `--space-2: 8px`, `--space-3: 12px`, `--space-4: 16px`, `--space-5: 20px`, `--space-6: 24px`, `--space-8: 32px`.
- **Raios:** `--radius-sm: 8px` (chips/botões compactos), `--radius-md: 12px` (inputs, selects e botões padrão), `--radius-lg: 16px` (cards, tabelas e modais), `--radius-pill: 999px` (apenas pills/badges).
- **Elevação:** `--shadow-sm`, `--shadow-md`, `--shadow-lg` e `--overlay-backdrop`.
- **Camadas (`z-index`):** `--z-header: 100`, `--z-sidebar: 200`, `--z-dropdown: 400`, `--z-modal: 1000`, `--z-toast: 1200`.

---

## 3. Tipografia e Escaneabilidade Financeira

1. **Família Tipográfica:** `Lexend, system-ui, sans-serif`, carregada via `<link>` em `index.html` com `preconnect` e `display=swap` (**proibido `@import`** em CSS/TS).
2. **Pesos Permitidos:** `400` (corpo), `500` (labels/botões), `600` (subtítulos/valores), `700` (títulos de página e KPIs). **Proibido `font-weight: 900`.**
3. **Alinhamento Numérico Obrigatório (`tabular-nums`):**
   - Aplicar `font-variant-numeric: tabular-nums` (ou classe `.tabular-nums`) em **todos** os valores monetários (`R$`), KPIs, células de valor e data em tabelas, totais de legenda e eixos de gráficos.
4. **Hierarquia Tipográfica:**
   - Título de página (`<h1>`): `22px–24px` desktop (`20px` mobile), `font-weight: 700`.
   - Valor de KPI: `22px–24px` desktop (`18px` mobile), `font-weight: 700`, `tabular-nums`.
   - Título de card/seção (`<h2>`): `16px–18px`, `font-weight: 600`.
   - Corpo / tabela / inputs: `14px–16px` (`>= 16px` obrigatório em inputs no mobile).
   - Metadados / legendas / badges: `12px–13px` com `color: var(--text-secondary)` ou `var(--text-muted)`.

---

## 4. Padrões de Componentes e Shell

- **Header:** título da seção (`<h1>`), saudação limpa (`Olá, {nome}` sem gradiente), **toggle de Modo Claro/Escuro** e botão **`"Sair"` discreto (*ghost*)** à direita.
- **Sidebar (Desktop) & Bottom Bar (Mobile `<= 768px`):**
  - Desktop: botão de colapsar implementado como `<button type="button" aria-label="Alternar menu">` sempre acessível via teclado/foco; CTA `+ Novo` em destaque com `--brand-primary`.
  - Mobile: Bottom Bar dedicada exclusivamente às abas principais com **ícone + rótulo curto (`1` palavra)** e CTA `+ Novo` central/destacado (sem toggle de tema espremido na barra de navegação).
- **4 Cards de KPI (`ContainerCategories` / `CardCategories`):**
  - Grid de `4` colunas no desktop e `2×2` compacto no mobile (visível tanto no `/dashboard` quanto em `/transacoes`).
  - Superfície neutra `var(--bg-surface)`, borda `1px solid var(--border-subtle)`, `IconBox` semântico, `tabular-nums`, destaque visual sutil no card `Saldo Atual` (*First-Read*) e micro-indicador `"Acumulado"` vs `"No período"`.
- **Formulários, Busca e Tabelas:**
  - Inputs e selects com `border: 1px solid var(--border-subtle)`, `border-radius: var(--radius-md)` (`12px`), foco com `border-color: var(--brand-primary)` + `box-shadow: 0 0 0 3px var(--focus-ring)` (proibido glow neon `12px`).
  - Busca sempre aberta e estável na toolbar de `/transacoes` e `/categorias` (proibido colapsar em `32px`).
  - Ações de linha em `<button type="button" aria-label="...">` (`>= 36px` desktop / `44px` mobile), com `faPenToSquare` (Editar) e `faTrashCan` (Excluir sempre com confirmação).
- **Modais (`ModalContainer`, `FormNew`, `FilterSection`, `Delete`):**
  - `role="dialog"`, `aria-modal="true"`, fechamento com `Escape`, backdrop `--overlay-backdrop`, `z-index: var(--z-modal)` e cabeçalho padronizado com botão fechar `faClose` (`aria-label="Fechar"`).
- **Auth (`/auth`):** card limpo com identidade própria do FinControl (sem imagem externa `colorlib.com` nem `height: 590px` fixa), botão `"Entrar como visitante"` integrado ao fluxo do formulário e alternância de modos via `<button type="button">`.
- **Relatórios (`/relatorios`):** enquanto não implementado, exibir Empty State estruturado `"Em breve"` com CTA de retorno ao Dashboard (ou manter link oculto da navegação).

---

## 5. Design Contracts por Superfície (Referência para Criação e Finish Gate)

| Superfície | Rota / Contexto | Usuário + Job | First-read Object | Primary Action | Densidade | Prioridade Responsiva (`<= 768px`) |
|---|---|---|---|---|---|---|
| **`auth-login`** | `/auth` | Autenticar, cadastrar ou testar como visitante | Formulário de login e marca FinControl | `Entrar` (ou `Entrar como visitante`) | Balanceada | Card fluido sem altura fixa nem imagem decorativa; inputs `>= 16px` |
| **`dashboard`** | `/dashboard` | Avaliar saúde financeira e evolução mensal | 4 Cards de KPI (`Saldo Atual` em destaque) + contexto de período | Alternar período ou `+ Novo` lançamento | Balanceada | Grid `2×2` de KPIs no topo; gráficos empilhados `width="100%"` sem overflow |
| **`transacoes`** | `/transacoes` | Consultar, filtrar, editar e excluir lançamentos | Resumo do período + lista/tabela de transações | `+ Nova Receita/Despesa` ou filtrar/buscar | Compacta | KPIs `2×2` compactos + busca estável + tabela/lista sem overflow horizontal |
| **`categorias`** | `/categorias` | Gerenciar categorias de receitas e despesas | Abas `Despesa`/`Receita` + lista de categorias | `+ Nova Categoria` ou editar/excluir | Compacta | Seletor de tipo + busca estável + ações com alvo `>= 44px` |
| **`relatorios`** | `/relatorios` | Explorar relatórios analíticos (ou estado em construção) | Cabeçalho da seção + conteúdo/Empty State estruturado | Voltar ao Dashboard / gerar relatório | Balanceada | Layout em coluna única limpa sem texto cru |
| **`modal-nova-despesa`** | Modal `FormNew` | Registrar ou editar receita, despesa ou categoria | Título do modal + campos principais (`Descrição`, `Valor`, `Categoria`, `Data`) | `Salvar` / `Cadastrar` | Balanceada | Largura total responsiva com padding seguro, scroll interno e inputs `>= 16px` |

---

## 6. Matriz de Estados Obrigatórios, Acessibilidade e Zero Overflow Mobile

| Estado / Requisito | Padrão Obrigatório |
|---|---|
| **`loading`** | Skeleton com dimensões estáveis (evitando CLS) ou indicador linear discreto na área afetada. |
| **`empty`** | Mensagem objetiva (`1` linha) + **1 CTA direto de recuperação** (`Limpar filtros`, `+ Nova Transação`, `+ Nova Categoria`). Proibido ícone `6x` gigante ou mensagem sem ação. |
| **`error`** | Mensagem acionável com `var(--color-expense)` / `var(--color-expense-soft)` + botão `Tentar novamente`. |
| **`disabled`** | `opacity: 0.55; cursor: not-allowed;` usando atributo nativo `disabled`. |
| **`:focus-visible`** | Obrigatório em todo controle interativo novo: `outline: 2px solid var(--brand-primary); outline-offset: 2px;` (ou `box-shadow: 0 0 0 3px var(--focus-ring)`). |
| **`prefers-reduced-motion`** | Respeitar `@media (prefers-reduced-motion: reduce)` em transições/animações. |
| **Alvos de toque & Inputs Mobile** | Em `<= 768px`, botões de ação novos com altura mínima de **`44px`** e inputs/selects com **`font-size >= 16px`** (previne auto-zoom no iOS). |
| **Zero Overflow Horizontal** | `document.documentElement.scrollWidth <= window.innerWidth + 1` em **`1440×900`**, **`390×844`** e **`320×640`**. Usar `minmax(0, 1fr)` em grids e `min-width: 0` em containers flex. |

---

## 7. Forbidden Defaults (Disparam `HOLD` no Finish Gate)

Os padrões abaixo são **explicitamente proibidos** em código novo ou alterado:
1. **Cores `#hex` ou `rgb()/rgba()/hsl()` literais** fora de `src/styles/` (ou preto puro `#000`/`#000000` em qualquer arquivo novo).
2. **Emojis decorativos** em textos de interface, botões, cabeçalhos ou badges.
3. **URLs externas de template** (ex.: `colorlib.com`) ou gradientes decorativos em textos/headers.
4. **Glow neon no foco** (`box-shadow: 0 0 12px ...`) ou `font-weight: 900` ou `@import` em CSS/TS.
5. **Controles interativos não semânticos** (`<div onClick>` sem `role="button"` ou `<a onClick>` sem `href`) em `.tsx` novo.
6. **Overflow horizontal** em `1440px`, `390px` ou `320px`, ou `min-width >= 500px` dentro de `@media (max-width: ...)`, ou inputs mobile com `font-size < 16px`.
7. **Violação nova de contraste WCAG 2.1 AA** (sem waiver registrado) ou quebra visual clara no Modo Escuro (`html[data-theme="dark"]`).
8. **Fluxo assíncrono novo sem `loading`, `empty` com CTA e `error` recuperável**, ou ação destrutiva sem confirmação.

> **Atenção (Evitar Falso Positivo no AI Finish Gate):** os **4 cards de KPI separados** em superfície neutra (`var(--bg-surface)` + borda `1px` + `IconBox` semântico) **SÃO o padrão oficial aprovado** para o FinControl e **não** devem disparar `HOLD`.

---

## 8. UI Finish Gate — Política `HOLD` vs `WARN` e Automação no CI

O controle de qualidade visual é executado automaticamente no workflow [`.github/workflows/ui-ci-gate.yml`](../.github/workflows/ui-ci-gate.yml) em **3 camadas**:

1. **Camada 1A — Fast Gate (`npm run lint` + `npm run lint:ui-diff` + `npm run build`):**
   - `scripts/check-ui-diff.mjs` audita apenas linhas adicionadas (`+`) no diff de `src/` e `index.html` (Ratchet).
2. **Camada 1B — Playwright + `@axe-core/playwright` (`npm run test:ui`):**
   - Audita as 6 superfícies oficiais em `1440×900`, `390×844` e `320×640`, em `light` e `dark`, gerando `test-results/ui-evidence/` (`24` PNGs + `manifest.json`).
   - Dívidas legadas mapeadas na [Issue #27](https://github.com/JovanneSousa/fin/issues/27) ficam isoladas em `tests/ui/axe-known-debt.json` para remoção progressiva nas Ondas 1–4.
3. **Camada 2 — AI UI Finish Gate Multimodal (`npm run ai:ui-gate`):**
   - `scripts/ai-ui-finish-gate.mjs` aplica *Smart Scope* sobre o diff React, envia screenshots + diff + este documento ao Gemini (`gemini-2.5-flash` por padrão) e publica comentário idempotente no PR (`PASS | HOLD | SKIPPED`), controlado por `GEMINI_API_KEY`, `AI_GATE_MODEL` e `AI_GATE_ENFORCE` (`advisory` | `main` | `all`).

### Severidade
| Nível | Efeito | Critério |
|---|---|---|
| **`HOLD` (Bloqueante)** | Falha o check / impede merge (conforme `AI_GATE_ENFORCE` na Camada 2) | Qualquer *Forbidden Default* (Seção 7), overflow horizontal, input mobile `< 16px`, violação nova WCAG AA, quebra em `dark` mode, violação de *First-read*/*Primary action* do Design Contract. |
| **`WARN` (Advisory)** | Reportado no resumo/PR sem bloquear | Refinamentos secundários de espaçamento, `style={{}}` inline justificado (ex.: Recharts) ou dívida legada fora do diff. |

### Checklist Rápido Pré-Commit (Devs e LLMs)
- [ ] Tokens semânticos (`var(--*)` / `theme.tokens.*`), zero `#hex`/`#000` fora de `src/styles/`, validado em `light` e `dark`?
- [ ] `tabular-nums` aplicado em valores `R$`, datas e contadores?
- [ ] Zero emojis decorativos, ícones coerentes (`faPenToSquare` editar, `faTrashCan` excluir) e `aria-label` em botões *icon-only*?
- [ ] Sem `<div onClick>`/`<a onClick>` sem semântica; `:focus-visible` e `Escape` em modais cobertos?
- [ ] Estados `loading`, `empty` (com CTA) e `error` (com recuperação) tratados?
- [ ] `npm run lint`, `npm run lint:ui-diff`, `npm run test:run`, `npm run build` e `npm run test:ui` passando?
