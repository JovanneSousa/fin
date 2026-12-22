# 💎 FinControl (`fin`) — Dashboard de Finanças Pessoais

O **FinControl** é a aplicação web SPA do ecossistema de finanças pessoais, desenvolvida em **React 19**, **TypeScript** e **Vite**, integrada via **OAuth 2.0 / OIDC (PKCE)** ao **Identix** e à **Fin-API (.NET 10)**.

---

## ✨ Funcionalidades Entregues (Fases 0 e 1)

- **🔐 Autenticação OIDC 2.0 (PKCE):** login seguro via `oidc-client-ts` com callbacks dedicados (`/auth/callback`, `/logout/callback`) e renovação automática de sessão.
- **📊 Dashboard Financeiro:** KPIs de Saldo Atual (Real vs. Previsto com pendências), Receitas, Despesas, Balanço Mensal e gráficos interativos (Recharts).
- **💸 Gestão Completa de Transações (`/transacoes`):**
  - Lançamentos **À vista**, **Parcelados** (`POST /api/installments`) e **Recorrentes** (`POST /api/recurrences`) em **Carteira** ou **Cartão de Crédito**.
  - **Status (`Efetivada` / `Pendente`)** com ação rápida **"Dar baixa"**, **Estorno** parcial/total e **Tags** transversais com criação rápida e filtros.
  - Abas dedicadas de **Lançamentos**, **Recorrências & Assinaturas** (com painel mensal/anualizado) e **Parcelamentos** (filtros por status e competência).
- **💳 Cartões de Crédito e Faturas (`/cartoes`):** CRUD completo de cartões, limite disponível/comprometido, melhor dia de compra, timeline de faturas, pagamento total/parcial, transporte de saldo (`carry-over`), estorno na fatura e antecipação de parcelas com desconto.
- **👁️ Modo Privacidade Global:** toggle 1-clique no `Header` mascarando valores monetários em cards, gráficos, tabelas, formulários e faturas.
- **🎨 Personalização de Temas:** seletor de paletas customizáveis e alternância Light/Dark (`ThemeCustomizer`).

---

## 🚀 Stack Principal

- **React 19** + **TypeScript 5.9** + **Vite 7**
- **Redux Toolkit** + **React Router DOM v7** + **Styled Components v6**
- **OIDC (`oidc-client-ts`)** + **Axios**
- **React Hook Form + Yup**, **Recharts**, **FontAwesome**
- **Vitest + Testing Library + MSW** + **Playwright + Axe**

---

## ⚙️ Configuração de Ambiente (`.env`)

Consulte [`.env.example`](.env.example) para as variáveis de ambiente (`VITE_API_URL`, `VITE_OIDC_AUTHORITY`, `VITE_OIDC_CLIENT_ID`, `VITE_OIDC_REDIRECT_URI`, `VITE_OIDC_POST_LOGOUT_REDIRECT_URI`, `VITE_OIDC_SCOPE`).

---

## 🛠️ Comandos Principais

```bash
npm install
npm run dev           # Desenvolvimento (Vite)
npm run lint          # ESLint
npm run test:run      # Suíte Vitest + MSW
npm run build         # Type-check (tsc -b) + build de produção
```

---

## 🤖 Documentação AI-First

- **[CONTEXT.md](CONTEXT.md):** Mapa de arquitetura, slices, componentes SOLID, regras de TypeScript/UI e pontos de atenção.
- **[docs/FLOWS.md](docs/FLOWS.md):** Diagramas e mapeamento detalhado de todos os fluxos e endpoints consumidos.
- **[docs/ui-guidelines.md](docs/ui-guidelines.md):** Diretrizes obrigatórias de UI/UX, tokens e acessibilidade.
- **[docs/GIT_WORKFLOW.md](docs/GIT_WORKFLOW.md):** Convenções de branches (`branch -> preview -> main`) e commits.
