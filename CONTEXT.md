# CONTEXT.md — FinControl (`fin`)

> **Ponto de entrada AI-First** para agentes de IA e desenvolvedores entenderem rapidamente a arquitetura atual (pós-OIDC e Fases 0/1), slices Redux, componentes SOLID, diretrizes de UI ([`docs/ui-guidelines.md`](docs/ui-guidelines.md)) e fluxos reais deste repositório.

---

## 1. Visão Geral do Projeto

- **Aplicação:** **FinControl** (`fin`), SPA React 19 + TypeScript de finanças pessoais.
- **Autenticação:** OAuth 2.0 / OIDC (PKCE) via [`oidcClient.ts`](src/Services/oidcClient.ts) (`oidc-client-ts`), com rotas `/auth/callback` e `/logout/callback`.
- **Backend:** `Fin-API` (`VITE_API_URL`) com contratos aditivos das Fases 0 e 1 (Carteiras, Parcelamentos, Recorrências/Assinaturas, Cartões e Faturas).

---

## 2. Comandos e Qualidade

```bash
npm run dev           # Servidor de desenvolvimento
npm run lint          # ESLint (0 erros obrigatórios)
npm run lint:ui-diff  # Linter Ratchet de UI/UX sobre linhas novas
npm run test:run      # Vitest + Testing Library + MSW
npm run build         # tsc -b && vite build
npm run test:ui       # Playwright + @axe-core/playwright
```

Regras TypeScript estritas: `strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true`, `verbatimModuleSyntax: true`.

---

## 3. Mapa da Arquitetura (`src/`)

```text
src/
├── App.tsx                       # ThemeProvider + PrivacyProvider + FormNewProvider + GlobalStyle + BrowserRouter
├── routes/                       # PrivateRoute + rotas (/dashboard, /transacoes, /carteiras, /cartoes, /categorias, /planejamento, /relatorios, /auth/callback, /logout/callback)
├── pages/                        # MainPage, TransacaoPage, WalletsPage, CardsPage, CategoriaPage, PlanningPage, ReportsPage, AuthPage, AuthCallbackPage, LogoutCallbackPage
├── Layouts/DefaultLayout/        # Shell autenticado: Sidebar, Header (Privacy + ThemeCustomizer), Outlet, Modal global e bootstrap
├── Store/
│   ├── index.ts                  # Store Redux (auth, categories, transactions, usuarios, theme, installments, recurrences, cards, wallets, reports, planning)
│   └── reducers/                 # Slices + thunks de cada domínio
├── Services/                     # api.ts (Bearer OIDC), oidcClient.ts, authStorage.ts, authRefresh.ts
├── Hooks/                        # useAuth, useCategory, useTransactions, useTransactionTable, useExpenseSubmit, useWallets, useReports, usePlanning, usePaginacao, useIsMobile
├── contexts/
│   ├── FormNew/                  # Controle do modal global de criação/edição
│   └── Privacy/                  # PrivacyProvider + usePrivacy (formatMoney, hideValues, togglePrivacy)
├── components/
│   ├── FormNew/                  # FormDespesa, FormReceita, EditTransaction, FormCategoria, EditCategory, PaymentMethodPicker
│   ├── Cards/                    # CardFormPanel, CreditCardGrid, InvoiceDetailPanel, styles
│   ├── Wallets/                  # WalletFormPanel, WalletTransferPanel, WalletAdjustPanel, WalletReservesSection, WalletsSummaryBar, WalletCardGrid, constants, styles
│   ├── Reports/                  # NetWorthTab, CashFlowForecastTab, HealthComparativeTab, CalendarTab, styles
│   ├── Planning/                 # BudgetsTab, BudgetFormPanel, AllocationTab, AllocationRuleFormPanel, GoalsTab, GoalFormPanel, GoalDetailPanel, constants, styles
│   ├── Tabela/                   # TransacaoTabela, CategoriaTabela, TransactionRowActions, RefundTransactionModal, TopoTabela, RodapeTabelas
│   ├── Transacoes/               # RecurrencesTab, InstallmentsTab, Phase0Styles
│   ├── ThemeCustomizer/          # Paletas de tema + modo claro/escuro
│   └── ...                       # Dashboards, Graficos, CardCategories, FilterSection, Header, SideBar, ModalContainer
└── styles/                       # tokens.ts, theme.ts, themePalettes.ts, globalstyle.ts
```

### Componentes SOLID Reutilizáveis (Obrigatório reutilizar)
- **`PaymentMethodPicker` (`src/components/FormNew/PaymentMethodPicker.tsx`):** seletor `Carteira` vs `Cartão de Crédito` com carregamento de cartões ativos.
- **`useExpenseSubmit` (`src/Hooks/useExpenseSubmit.ts`):** encapsula a estratégia de envio por modo (`single` / `installment` / `recurring`) e refresh coordenado dos slices.
- **`CardFormPanel`, `CreditCardGrid`, `InvoiceDetailPanel` (`src/components/Cards/`):** subcomponentes coesos da página `/cartoes`.
- **`TransactionRowActions` e `RefundTransactionModal` (`src/components/Tabela/`):** ações de linha unificadas (mobile/desktop) e modal isolado de estorno.

---

## 4. Fluxos Críticos (Resumo)

> Diagramas e tabela completa de endpoints em **[`docs/FLOWS.md`](docs/FLOWS.md)**.

1. **OIDC PKCE:** `oidcClient` redireciona para o IdP, recebe o callback em `/auth/callback`, armazena a sessão em `sessionStorage` e injeta o `Bearer` token em `api.ts`.
2. **Despesa no Cartão / Carteira:** `FormDespesa` usa `PaymentMethodPicker` + `useExpenseSubmit` para enviar `creditCardId` em `/api/transacoes/novo` (à vista), `/api/installments` (parcelado) ou `/api/recurrences` (recorrente) e sincroniza `cards`, `saldoTotal` e `balanceSummary`.
3. **Status, Dar Baixa, Estorno e Saldo Previsto:** `CardCategories` consulta `/api/transacoes/saldo-resumo` exibindo `Previsto` quando há pendências; `TransacaoTabela` oferece ações rápidas de `settleTransaction` e `createRefund`.
4. **Modo Privacidade:** todo valor monetário exibido na UI (cards, tabelas, gráficos Recharts, faturas e modo leitura de edição) **deve** usar `usePrivacy().formatMoney` / `hideValues` — nunca `formatCurrency` direto.

---

## 5. Pontos de Atenção

- **Contratos híbridos:** `POST api/transacoes/novo` envia `CreateTransactionRequest` (inglês), enquanto `GET`/`PUT api/transacoes/*` retornam/recebem `TransacaoDTO` (português + campos aditivos da Fase 0/1). A unificação completa ocorrerá na Fase 5.
- **Rotas ativas:** `/planejamento` (Fase 4: Orçamentos, Equilíbrio 50/30/20 e Metas Inteligentes) e `/relatorios` (Fase 3: Patrimônio, Fluxo Projetado, Saúde/DRE e Calendário) ativos.
- **Fluxo Git:** `branch -> PR -> preview -> PR -> main` ([`docs/GIT_WORKFLOW.md`](docs/GIT_WORKFLOW.md)).
