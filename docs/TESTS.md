# Guia da Suíte de Testes Automatizados e Regras de Negócio (`docs/TESTS.md`)

Este documento descreve a arquitetura da suíte de testes do **FinControl (`fin`)**, como executá-la e todas as regras de negócio garantidas por testes automatizados.

---

## 1. Stack e Comandos

- **Runner & Cobertura:** `Vitest` + `@vitest/coverage-v8`
- **DOM & Interação de UI:** `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`
- **Mocks HTTP (`Fin-API` e `Auth.Api`):** `MSW v2` (`msw/node`)
- **CI/CD:** `.github/workflows/ci.yml` executa `lint` → `test:run` → `build` em todo push e PR para `preview` e `main`.

```bash
npm test               # Executa Vitest em modo watch
npm run test:run       # Executa toda a suíte uma única vez (usado na CI)
npm run test:coverage  # Executa a suíte e gera relatório de cobertura V8 (text, html, lcov)
```

---

## 2. Estrutura de Diretórios (`tests/`)

```text
tests/
├── setup.ts                                # Matchers jest-dom, ciclo do servidor MSW, limpeza de localStorage e ResizeObserver
├── helpers/
│   └── renderWithProviders.tsx             # createTestStore() + renderWithProviders() (Redux, ThemeProvider, FormNewProvider, MemoryRouter)
├── mocks/
│   ├── fixtures.ts                         # Dados realistas (categorias, ícones, cores, transações, tokens JWT)
│   ├── handlers.ts                         # Handlers MSW da Fin-API e Auth.Api
│   └── server.ts                           # Instância setupServer(...handlers)
├── utils/
│   └── datas-e-formatacao.test.ts          # Regras de calendário local, fuso horário UTC-3/-4 e formatação
├── validations/
│   └── schemas.test.ts                     # Regras Yup de Receita, Despesa (parcelas), Categoria (0/1) e Auth
├── services/
│   └── auth-session-refresh.test.ts        # authStorage (6 chaves + auto-cura), single-flight refresh e retry 401 no Axios
├── store/
│   ├── transactionsSlice.test.ts           # Saldo atual vs meses futuros, período ativo, recorrências/parcelas, saldo R$ 0,00
│   └── categories-and-auth-slice.test.ts   # Roteamento Renda(0)/Despesa(1), hidratação, fluxos públicos e logout global
└── components/
    └── fluxos-criticos-ui.test.tsx         # Integração UI: CardCategories, Seletores, Tabelas, EditCategory, FilterSection e PrivateRoute
```

---

## 3. Matriz de Regras de Negócio Cobertas

| Domínio | Invariantes e Regras Garantidas | Arquivo |
| :--- | :--- | :--- |
| **1. Datas & Fuso Horário** | `startDate` e `endDate` sempre formatados como `YYYY-MM-DD` local sem transbordar para o dia `01` do mês seguinte às `23:59:59.999`; `obterDataHojeLocal()` dinâmico no fuso local (inclusive após `21h` e na virada da meia-noite); `parseDataISO("YYYY-MM-01T00:00:00Z")` e `formataDataExtenso` sem recuar 1 dia/mês; `subtraiMeses` para `1/3/6/12` meses e anos bissextos. | [`datas-e-formatacao.test.ts`](../tests/utils/datas-e-formatacao.test.ts) |
| **2. Validações de Formulário** | Normalização de vírgula decimal (`"150,50"` → `150.5`); valores estritamente positivos; `parcelas >= 2` obrigatório apenas quando `isRecurring === true`; `categoriaSchema` aceitando `TransactionType.Renda (0)` e `Despesa (1)`; regras de complexidade e confirmação de senha no cadastro. | [`schemas.test.ts`](../tests/validations/schemas.test.ts) |
| **3. Saldo, Período e Recorrências** | Transações de meses futuros **não** alteram `Saldo Atual` nem poluem `periodoSelecionado.items`; transações de meses passados ajustam `Saldo Atual` sem poluir o mês aberto; edições ajustam saldo e removem da tabela se a data mudar de mês; mutações com recorrência/parcelas revalidam silenciosamente sem piscar skeletons; `Saldo Atual === R$ 0,00` busca `GET /api/transacoes/saldo` apenas 1 vez. | [`transactionsSlice.test.ts`](../tests/store/transactionsSlice.test.ts), [`fluxos-criticos-ui.test.tsx`](../tests/components/fluxos-criticos-ui.test.tsx) |
| **4. Categorias** | `TransactionType.Renda === 0` e `Despesa === 1` consistentes em listagem, criação, edição e schema; reconciliação de `icone`/`cor` no Redux; movimentação entre abas ao alterar tipo; bloqueio de Nome e Tipo em categorias padrão (`isDefault: true`); `isEmpty` independente por aba; busca textual sem acento + botão `✕`; exibição de `errorDelete` ao tentar excluir categoria vinculada a transações. | [`categories-and-auth-slice.test.ts`](../tests/store/categories-and-auth-slice.test.ts), [`fluxos-criticos-ui.test.tsx`](../tests/components/fluxos-criticos-ui.test.tsx) |
| **5. Autenticação & Sessão** | `refreshUsuario` persiste `LoginResponse` completo (`accessToken`, `refreshToken` rotacionado, `expiresIn`, `claims`, `user`, `userId`); *single-flight* garante apenas 1 `POST /refresh-token` sob chamadas paralelas; retry único em `401`; `hydrate()` preserva sessão no `F5` quando há `refreshToken` (e cura token `"[object Object]"` legado); registro e recuperação de senha **não** autenticam; `logout` limpa todas as 6 chaves e todos os slices; `PrivateRoute` impede chamadas `Bearer null`. | [`auth-session-refresh.test.ts`](../tests/services/auth-session-refresh.test.ts), [`categories-and-auth-slice.test.ts`](../tests/store/categories-and-auth-slice.test.ts), [`fluxos-criticos-ui.test.tsx`](../tests/components/fluxos-criticos-ui.test.tsx) |
| **6. UX, Ordenação e Seletores** | `ComparativoSeletor` inicia com intervalo real de 3 meses via Redux (`qtdMeses`) e alterna para `6 Meses`/`1 Ano`; `SeletorTransacao` destaca mês ativo (`is-active`) e setas de ano disparam busca; `FilterSection` preserva estado ao reabrir e inclui parcelas `2..N` (`parcelas > 1`). | [`fluxos-criticos-ui.test.tsx`](../tests/components/fluxos-criticos-ui.test.tsx) |
