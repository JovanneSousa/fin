import { describe, expect, it } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { server } from "../mocks/server";
import {
  API_URL,
  createMockToken,
  mockCategorias,
  mockTransacoes,
} from "../mocks/fixtures";
import { renderWithProviders } from "../helpers/renderWithProviders";
import { authStorage } from "../../src/Services/authStorage";
import TransacaoTabela from "../../src/components/Tabela/TransacaoTabela";
import { CategoriaTabela } from "../../src/components/Tabela/CategoriaTabela";
import { TransactionType } from "../../src/Utils/Enums/Transacao";
import {
  formatarDataISO,
  primeiroDiaMes,
  ultimoDiaMesAtual,
} from "../../src/Utils/Datas";
import { initialState as txInitialState } from "../../src/Store/reducers/transactions";
import { initialState as catInitialState } from "../../src/Store/reducers/categories";

const authenticatedAuthState = {
  login: { loading: false, error: null },
  register: { loading: false, error: null, success: null },
  forgot: { loading: false, error: null, success: null },
  reset: { loading: false, error: null, success: null },
  isAuthenticated: true,
  user: { id: "user-1", name: "Jovanne" },
};

describe("Onda 4 — Tabelas de Transações e Categorias, Busca Estável e Acessibilidade", () => {
  it("TransacaoTabela: toolbar acessível, ordenação com aria-sort, ícones semânticos e Sem categoria sem aspas", async () => {
    authStorage.save(createMockToken("onda4-tx-1"));
    const user = userEvent.setup();

    const transacaoSemCategoria = {
      ...mockTransacoes[0],
      id: "tx-sem-cat",
      titulo: "Ajuste Avulso",
      categoriaId: "cat-inexistente",
      categoria: undefined,
    };

    renderWithProviders(<TransacaoTabela />, {
      preloadedState: {
        auth: authenticatedAuthState,
        categories: {
          ...catInitialState,
          items: {
            despesa: mockCategorias.filter((c) => c.type === TransactionType.Despesa),
            receita: mockCategorias.filter((c) => c.type === TransactionType.Renda),
            status: "succeeded",
            error: null,
          },
        },
        transactions: {
          ...txInitialState,
          periodoSelecionado: {
            items: [mockTransacoes[0], transacaoSemCategoria],
            loading: false,
            error: null,
            status: "succeeded",
            startDate: formatarDataISO(primeiroDiaMes()),
            endDate: formatarDataISO(ultimoDiaMesAtual()),
            mesReferencia: formatarDataISO(primeiroDiaMes()),
          },
        },
      },
    });

    // Toolbar acessível (select, filtro, busca sempre aberta e paginação)
    expect(
      screen.getByRole("combobox", { name: /Filtrar transações por tipo/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Filtros avançados/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("textbox", { name: /Pesquisar transações/i }),
    ).toBeVisible();
    expect(
      screen.getByRole("button", { name: "Primeira página" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Página anterior" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Próxima página" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Última página" }),
    ).toBeInTheDocument();

    // Fallback sem aspas literais
    expect(screen.getByText("Sem categoria")).toBeInTheDocument();
    expect(screen.queryByText('"Sem categoria"')).not.toBeInTheDocument();

    // Botões de ação de linha semânticos com ícones lápis e lixeira
    await user.click(
      screen.getByRole("button", { name: /Mais ações para Supermercado/i }),
    );
    const editarBtn = screen.getByRole("menuitem", { name: /Editar/i });
    const excluirBtn = screen.getByRole("menuitem", { name: /Excluir/i });
    expect(editarBtn.querySelector('[data-icon="pen-to-square"]')).toBeTruthy();
    expect(excluirBtn.querySelector('[data-icon="trash-can"]')).toBeTruthy();
    await user.keyboard("{Escape}");

    // Ordenação por botão atualizando aria-sort no <th>
    const valorHeader = screen.getByRole("columnheader", { name: /Valor/i });
    expect(valorHeader).toHaveAttribute("aria-sort", "none");
    await user.click(screen.getByRole("button", { name: /Valor/i }));
    expect(valorHeader).toHaveAttribute("aria-sort", "descending");
    await user.click(screen.getByRole("button", { name: /Valor/i }));
    expect(valorHeader).toHaveAttribute("aria-sort", "ascending");
  });

  it("TransacaoTabela: exibe CTAs contextuais (Limpar filtros, Nova Despesa e Tentar novamente)", async () => {
    authStorage.save(createMockToken("onda4-tx-2"));
    const user = userEvent.setup();

    // 1. Vazio por filtro ativo -> Limpar filtros restaura itens
    const { unmount } = renderWithProviders(<TransacaoTabela />, {
      preloadedState: {
        auth: authenticatedAuthState,
        transactions: {
          ...txInitialState,
          periodoSelecionado: {
            items: [mockTransacoes[0]],
            loading: false,
            error: null,
            status: "succeeded",
            startDate: "2026-12-01",
            endDate: "2026-12-31",
            mesReferencia: "2026-12-01",
          },
        },
      },
    });

    const buscaInput = screen.getByRole("textbox", {
      name: /Pesquisar transações/i,
    });
    await user.type(buscaInput, "termo-inexistente");
    expect(
      screen.getByText(/Nenhuma transação encontrada para os filtros aplicados/i),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Limpar filtros" }));
    expect(screen.getByText("Supermercado")).toBeInTheDocument();
    unmount();

    // 2. Período realmente vazio -> CTA Nova Despesa
    const { unmount: unmountEmpty } = renderWithProviders(<TransacaoTabela />, {
      preloadedState: {
        auth: authenticatedAuthState,
        transactions: {
          ...txInitialState,
          periodoSelecionado: {
            items: [],
            loading: false,
            error: null,
            status: "succeeded",
            startDate: "2026-12-01",
            endDate: "2026-12-31",
            mesReferencia: "2026-12-01",
          },
        },
      },
    });

    expect(
      screen.getByText(/Nenhuma transação registrada neste período/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Nova Despesa/i }),
    ).toBeInTheDocument();
    unmountEmpty();

    // 3. Estado failed -> CTA Tentar novamente dispara nova busca
    let tentativas = 0;
    server.use(
      http.get(`${API_URL}/api/transacoes/periodo`, () => {
        tentativas += 1;
        return HttpResponse.json({ success: true, data: [mockTransacoes[0]] });
      }),
    );

    renderWithProviders(<TransacaoTabela />, {
      preloadedState: {
        auth: authenticatedAuthState,
        transactions: {
          ...txInitialState,
          periodoSelecionado: {
            items: [],
            loading: false,
            error: "Falha ao carregar período",
            status: "failed",
            startDate: "2026-12-01",
            endDate: "2026-12-31",
            mesReferencia: "2026-12-01",
          },
        },
      },
    });

    expect(screen.getByText(/Falha ao carregar período/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Tentar novamente" }));

    await waitFor(() => {
      expect(tentativas).toBe(1);
      expect(screen.getByText("Supermercado")).toBeInTheDocument();
    });
  });

  it("CategoriaTabela: cabeçalho Ícone, ações semânticas e CTAs de recuperação em empty/error", async () => {
    authStorage.save(createMockToken("onda4-cat-1"));
    const user = userEvent.setup();

    let recarregamentos = 0;
    server.use(
      http.get(`${API_URL}/api/categories`, () => {
        recarregamentos += 1;
        return HttpResponse.json({ success: true, data: mockCategorias });
      }),
    );

    const { unmount } = renderWithProviders(<CategoriaTabela />, {
      preloadedState: {
        auth: authenticatedAuthState,
        categories: {
          ...catInitialState,
          items: {
            despesa: mockCategorias.filter((c) => c.type === TransactionType.Despesa),
            receita: [],
            status: "succeeded",
            error: null,
          },
        },
      },
    });

    expect(
      screen.getByRole("columnheader", { name: "Ícone" }),
    ).toBeInTheDocument();

    const editarBtn = screen.getByRole("button", {
      name: /Editar categoria Alimentação/i,
    });
    const excluirBtn = screen.getByRole("button", {
      name: /Excluir categoria Alimentação/i,
    });
    expect(editarBtn.querySelector('[data-icon="pen-to-square"]')).toBeTruthy();
    expect(excluirBtn.querySelector('[data-icon="trash-can"]')).toBeTruthy();

    // Busca sem resultado -> CTA Limpar busca
    const buscaInput = screen.getByRole("textbox", {
      name: /Pesquisar pelo nome da categoria/i,
    });
    await user.type(buscaInput, "categoria-inexistente");
    expect(
      screen.getByText(/Nenhuma categoria encontrada para a busca atual/i),
    ).toBeInTheDocument();
    await user.click(
      within(screen.getByRole("status")).getByRole("button", {
        name: "Limpar busca",
      }),
    );
    expect(screen.getByText("Alimentação")).toBeInTheDocument();

    // Aba Receita vazia -> CTA Nova Categoria no corpo
    await user.click(screen.getByRole("button", { name: "Receita" }));
    expect(
      screen.getByText(/Nenhuma categoria cadastrada nesta aba/i),
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole("button", { name: /Nova Categoria/i }).length,
    ).toBeGreaterThanOrEqual(1);
    unmount();

    // Estado failed -> CTA Tentar novamente
    renderWithProviders(<CategoriaTabela />, {
      preloadedState: {
        auth: authenticatedAuthState,
        categories: {
          ...catInitialState,
          items: {
            despesa: [],
            receita: [],
            status: "failed",
            error: "Erro ao carregar categorias",
          },
        },
      },
    });

    expect(
      screen.getByText(/Erro ao carregar categorias/i),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Tentar novamente" }));
    await waitFor(() => {
      expect(recarregamentos).toBe(1);
    });
  });
});
