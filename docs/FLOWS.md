# Mapeamento de Fluxos — FinControl (`docs/FLOWS.md`)

Este documento mapeia os fluxos reais implementados no **FinControl** (`fin`) após a migração OIDC e a entrega/saneamento das **Fases 0 e 1** da Issue #16.

---

## 1. Fluxo de Autenticação OAuth 2.0 / OIDC (PKCE)

```mermaid
sequenceDiagram
    participant User as Usuário
    participant App as FinControl (SPA)
    participant OIDC as oidc-client-ts
    participant IdP as Identix / Auth.Api
    participant API as Fin-API

    User->>App: Acessa rota privada sem sessão
    App->>OIDC: signinRedirect() (PKCE)
    OIDC->>IdP: /connect/authorize
    IdP-->>App: Redirect /auth/callback?code=...
    App->>OIDC: signinRedirectCallback()
    OIDC->>IdP: /connect/token (troca code + code_verifier)
    IdP-->>OIDC: access_token + id_token (sessionStorage)
    App->>API: Requests com Authorization: Bearer <token>
    API-->>App: UserJitProvisioningMiddleware provisiona usuário + Carteira Principal
```

- **Rotas públicas:** `/auth`, `/auth/callback` (`AuthCallbackPage`), `/logout/callback` (`LogoutCallbackPage`).
- **Rotas privadas (`PrivateRoute` + `DefaultLayout`):** `/dashboard`, `/transacoes`, `/cartoes`, `/categorias`, `/relatorios`.

---

## 2. Fluxo de Lançamento de Despesa e Receita

Gerenciado por `FormDespesa` + `PaymentMethodPicker` + `TagPicker` + `useExpenseSubmit`:

```mermaid
flowchart TD
    A["Modal Nova Despesa (FormDespesa)"] --> B{"Meio de Pagamento"}
    B -- Carteira --> C["walletId padrão + Status (Efetivada/Pendente)"]
    B -- Cartão --> D["creditCardId selecionado (Status fixo Settled)"]
    C --> E{"Forma de Lançamento"}
    D --> E
    E -- "À vista" --> F["POST /api/transacoes/novo"]
    E -- "Parcelado" --> G["POST /api/installments"]
    E -- "Recorrente" --> H["POST /api/recurrences"]
    F --> I["Refresh coordenado: periodo, saldo, saldo-resumo, cards"]
    G --> I
    H --> J["Refresh coordenado: subscriptions-summary, periodo, cards"]
```

- **Edição (`EditTransaction`):** exibe badge do cartão quando aplicável, permite editar `status` e `tagIds` via `TagPicker`, preserva `creditCardId`/`nature` no `PUT /api/transacoes/:id` e mascara o valor em modo somente leitura quando `hideValues === true`.

---

## 3. Fluxo de Transações, Filtros, Dar Baixa, Estorno e Dashboard

- **Dashboard (`CardCategories`):** carrega `fetchSaldoTotal()` e `fetchBalanceSummary()` (`GET /api/transacoes/saldo-resumo`), exibindo **Saldo Atual** (Real) e **Previsto** (quando há receitas/despesas pendentes).
- **Tabela (`TransacaoTabela` + `TransactionRowActions` + `RefundTransactionModal`):**
  - Exibe badges de `Pendente`, `Estorno`, `Pgto. Fatura`, `Cartão` e `#tags`.
  - **Dar baixa:** `PATCH /api/transacoes/:id/settle` + refresh de saldo, resumo e comparativo.
  - **Estornar:** `POST /api/transacoes/refund` (em carteira ou fatura do cartão) + refresh de saldo, resumo, comparativo e cartões.
  - **Filtros (`FilterSection`):** filtra por Tipo, Categorias, Recorrente/Parcelada, **Status** (`Efetivadas` / `Pendentes`) e **Tags**.

---

## 4. Fluxo de Cartões de Crédito e Faturas (`/cartoes`)

Composto por `CardsPage` -> `CardFormPanel`, `CreditCardGrid` e `InvoiceDetailPanel`:

1. **Gestão de Cartões:** criar (`POST /api/cards`), editar (`PUT /api/cards/:id`) e arquivar com confirmação inline (`DELETE /api/cards/:id`). Exibe barra de uso do limite, `availableLimit`, `committedLimit` e `bestPurchaseDay`.
2. **Timeline e Detalhe da Fatura:** `GET /api/cards/:id/invoices/timeline` e `GET /api/invoices/card/:cardId/competence/:yyyy-MM`.
3. **Operações Avançadas:**
   - **Pagar fatura (`POST /api/invoices/:id/pay`):** total ou parcial; atualiza cartões, timeline, saldo da carteira (`saldo` / `saldo-resumo`) e transações do período.
   - **Transportar saldo (`POST /api/invoices/:id/carry-over`):** disponível para faturas pagas parcialmente.
   - **Estorno na fatura (`POST /api/invoices/:id/refund`):** registra crédito na fatura aberta.
   - **Antecipar parcelas (`POST /api/invoices/:id/anticipate`):** ao visualizar uma fatura futura aberta, permite selecionar parcelas e aplicar desconto opcional trazendo-as para a fatura aberta atual.

---

## 5. Recorrências, Assinaturas e Parcelamentos (`/transacoes`)

- **Aba `Recorrências` (`RecurrencesTab`):** exibe KPIs do Painel de Assinaturas (`GET /api/recurrences/subscriptions-summary`), permite criar recorrências/assinaturas em **Carteira** ou **Cartão** (`creditCardId`), pausar/retomar/cancelar e reajustar valor com histórico — sempre sincronizando o resumo de assinaturas.
- **Aba `Parcelamentos` (`InstallmentsTab`):** lista `GET /api/installments` com filtros por status (`active`/`completed`/`all`) e competência (`YYYY-MM`), barra de progresso e exclusão segura com refresh de transações, saldo e cartões.

---

## 6. Modo Privacidade & Personalização de Temas

- **`PrivacyProvider` (`src/contexts/Privacy/`):** persiste `fin_privacy_mode` no `localStorage`, alternado no `Header`. Todos os valores monetários em `CardCategories`, `TransacaoTabela`, `GraficoBarras` (+ `LegendaItem`), `GraficoRosca`, `GraficoLinha`, `CardsPage` (`InvoiceDetailPanel`), `RecurrencesTab`, `InstallmentsTab` e `EditTransaction` passam por `formatMoney` / `hideValues`.
- **`ThemeCustomizer` (`src/components/ThemeCustomizer/`):** permite selecionar paletas de tema (`themePalettes.ts`) e alternar `light`/`dark`.

---

## 7. Mapa Consolidado de Endpoints Consumidos

| Módulo | Método & Rota | Slice / Thunk |
| :--- | :--- | :--- |
| **Transações** | `GET /api/transacoes/periodo`, `/saldo`, `/saldo-resumo`, `/saldo-mes`, `/:id` | `transactions.ts` |
| **Transações** | `POST /api/transacoes/novo`, `/refund` · `PATCH /:id/settle` · `PUT`/`DELETE /:id` | `transactions.ts` |
| **Categorias** | `GET`/`POST`/`PUT /atualizar/:id`/`DELETE` `/api/categories` · `/icones`, `/cores` | `categories.ts` |
| **Tags** | `GET`/`POST`/`DELETE` `/api/tags` | `tags.ts` |
| **Parcelamentos** | `GET`/`POST`/`DELETE` `/api/installments` | `installments.ts` |
| **Recorrências** | `GET`/`POST`/`PATCH /:id/amount|/pause|/resume|/cancel` · `/subscriptions-summary` | `recurrences.ts` |
| **Cartões** | `GET`/`POST`/`PUT`/`DELETE` `/api/cards` · `/:id/invoices/timeline` | `cards.ts` |
| **Faturas** | `GET /api/invoices/card/:cardId/competence/:comp` · `POST /:id/pay|/carry-over|/refund|/anticipate` | `cards.ts` |
| **Usuário** | `GET /api/usuarios` | `user.ts` |
