import { describe, expect, it, vi } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { server } from "../mocks/server";
import {
  API_URL,
  createMockToken,
  mockCategorias,
  mockCores,
  mockIcones,
  mockTransacoes,
} from "../mocks/fixtures";
import { renderWithProviders } from "../helpers/renderWithProviders";
import { authStorage } from "../../src/Services/authStorage";
import CardCategories from "../../src/components/CardCategories";
import Seletor from "../../src/components/Seletor";
import { CategoriaTabela } from "../../src/components/Tabela/CategoriaTabela";
import EditCategory from "../../src/components/FormNew/EditCategory";
import TransacaoTabela from "../../src/components/Tabela/TransacaoTabela";
import Rotas from "../../src/routes";
import { tiposCard } from "../../src/Utils";
import { TransactionType } from "../../src/Utils/Enums/Transacao";
import {
  formatarDataISO,
  primeiroDiaMes,
  subtraiMeses,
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

describe("Integração de UI — Fluxos Críticos da Issue #19", () => {
  it("CardCategories (Bug 2.5): saldo R$ 0,00 chama GET /api/transacoes/saldo apenas 1 vez sem loop", async () => {
    authStorage.save(createMockToken("card0"));
    let chamadasSaldo = 0;
    server.use(
      http.get(`${API_URL}/api/transactions/balance`, () => {
        chamadasSaldo += 1;
        return HttpResponse.json({ success: true, data: 0 });
      }),
    );

    renderWithProviders(<CardCategories type={tiposCard.saldoAtual} />, {
      preloadedState: {
        auth: authenticatedAuthState,
      },
    });

    await waitFor(() => {
      expect(screen.getByText(/Saldo Atual/i)).toBeInTheDocument();
      expect(screen.getByText(/0,00/)).toBeInTheDocument();
    });
    expect(chamadasSaldo).toBe(1);
  });

  it("ComparativoSeletor (Bug 5.2): exibe intervalo real de 3 meses já na primeira renderização e alterna para 6 Meses", async () => {
    authStorage.save(createMockToken("comp"));
    const user = userEvent.setup();
    const fim = ultimoDiaMesAtual();
    const inicio3 = subtraiMeses(fim, 3);
    const inicio6 = subtraiMeses(fim, 6);

    const mesInicio3 = inicio3.toLocaleString("pt-BR", { month: "long" });
    const mesInicio6 = inicio6.toLocaleString("pt-BR", { month: "long" });
    const mesFim = fim.toLocaleString("pt-BR", { month: "long" });

    renderWithProviders(<Seletor page="comparativo" />, {
      preloadedState: { auth: authenticatedAuthState },
    });

    const tituloInicial = screen.getByText(/até/i);
    expect(tituloInicial.textContent?.toLowerCase()).toContain(mesInicio3.toLowerCase());
    expect(tituloInicial.textContent?.toLowerCase()).toContain(mesFim.toLowerCase());
    expect(screen.getByRole("button", { name: "3 Meses" })).toHaveClass("is-active");

    await user.click(screen.getByRole("button", { name: "6 Meses" }));

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "6 Meses" })).toHaveClass("is-active");
      expect(screen.getByText(/até/i).textContent?.toLowerCase()).toContain(
        mesInicio6.toLowerCase(),
      );
    });
  });

  it("SeletorTransacao (Bug 5.3): destaca mês ativo com is-active e setas de ano disparam busca na API", async () => {
    authStorage.save(createMockToken("sel-tx"));
    const user = userEvent.setup();
    const startDatesRequisitados: string[] = [];

    server.use(
      http.get(`${API_URL}/api/transactions/period`, ({ request }) => {
        startDatesRequisitados.push(
          new URL(request.url).searchParams.get("startDate") ?? "",
        );
        return HttpResponse.json({ success: true, data: [] });
      }),
    );

    renderWithProviders(<Seletor page="transacoes" />, {
      preloadedState: {
        auth: authenticatedAuthState,
        transactions: {
          ...txInitialState,
          periodoSelecionado: {
            ...txInitialState.periodoSelecionado,
            startDate: "2026-12-01",
            endDate: "2026-12-31",
            mesReferencia: "2026-12-01",
            status: "succeeded",
          },
        },
      },
    });

    // Abre painel de meses/ano
    await user.click(screen.getByText(/dezembro/i));
    expect(screen.getByText("2026")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Dez" })).toHaveClass("is-active");

    // Clica na seta esquerda (ano anterior -> 2025-12-01)
    const botoes = screen.getAllByRole("button");
    await user.click(botoes[0]);

    await waitFor(() => {
      expect(startDatesRequisitados).toContain("2025-12-01");
    });
  });

  it("CategoriaTabela (Bugs 3.3 e 3.4): isEmpty independente por aba, busca normalizada e modal de exclusão com erro", async () => {
    authStorage.save(createMockToken("cat-tab"));
    const user = userEvent.setup();

    server.use(
      http.delete(`${API_URL}/api/categories/:id`, () =>
        HttpResponse.json(
          {
            success: false,
            errors: ["Não é possível deletar uma categoria associada a transações."],
          },
          { status: 400 },
        ),
      ),
    );

    renderWithProviders(<CategoriaTabela />, {
      preloadedState: {
        auth: authenticatedAuthState,
        categories: {
          ...catInitialState,
          items: {
            // 2 despesas e 0 receitas: aba Despesa NÃO pode aparecer vazia!
            despesa: mockCategorias.filter((c) => c.type === TransactionType.Despesa),
            receita: [],
            status: "succeeded",
            error: null,
          },
        },
      },
    });

    expect(screen.getByText("Alimentação")).toBeInTheDocument();
    expect(screen.getByText("Transporte")).toBeInTheDocument();

    // Busca sem acento encontra "Alimentação" e oculta "Transporte"
    const inputBusca = screen.getByPlaceholderText(/Pesquise pelo nome da categoria/i);
    await user.type(inputBusca, "alimentacao");
    expect(screen.getByText("Alimentação")).toBeInTheDocument();
    expect(screen.queryByText("Transporte")).not.toBeInTheDocument();

    // Limpa busca clicando no ícone X
    const clearIcon = document.querySelector('[data-icon="xmark"]') as HTMLElement;
    expect(clearIcon).toBeTruthy();
    await user.click(clearIcon);
    expect(screen.getByText("Transporte")).toBeInTheDocument();

    // Tenta excluir categoria vinculada a transações e valida exibição do erro da API no modal
    const deleteButtons = screen.getAllByRole("button", {
      name: /Excluir categoria/i,
    });
    await user.click(deleteButtons[0]);
    expect(screen.getByText(/Deseja excluir a categoria/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Excluir" }));
    await waitFor(() => {
      expect(
        screen.getAllByText(
          /Não é possível deletar uma categoria associada a transações/i,
        ).length,
      ).toBeGreaterThanOrEqual(1);
    });
    await user.click(screen.getByRole("button", { name: "Cancelar" }));

    // Alterna para aba Receita (vazia) -> exibe feedback de vazio com CTA
    await user.click(screen.getByRole("button", { name: "Receita" }));
    expect(
      screen.getByText(/Nenhuma categoria cadastrada nesta aba/i),
    ).toBeInTheDocument();
  });

  it("EditCategory (Bug 3.1): exibe opções corretas (0=Receita, 1=Despesa) e bloqueia Nome/Tipo em categoria padrão", () => {
    renderWithProviders(<EditCategory />, {
      preloadedState: {
        auth: authenticatedAuthState,
        categories: {
          ...catInitialState,
          icone: { item: mockIcones, status: "succeeded", error: null },
          cores: { item: mockCores, status: "succeeded", error: null },
          itemById: {
            item: mockCategorias[0], // Alimentação (isDefault: true, type: 1)
            status: "succeeded",
            error: null,
          },
        },
      },
    });

    const inputNome = screen.getByLabelText(/Nome da Categoria/i);
    const selectTipo = screen.getByLabelText(/Tipo/i);

    expect(inputNome).toBeDisabled();
    expect(selectTipo).toBeDisabled();
    expect(
      screen.getByText(
        /apenas cor, ícone e classificação 50\/30\/20 podem ser personalizados/i,
      ),
    ).toBeInTheDocument();

    const optReceita = screen.getByRole("option", { name: "Receita" }) as HTMLOptionElement;
    const optDespesa = screen.getByRole("option", { name: "Despesa" }) as HTMLOptionElement;
    expect(optReceita.value).toBe(String(TransactionType.Renda));
    expect(optDespesa.value).toBe(String(TransactionType.Despesa));
  });

  it("TransacaoTabela + FilterSection (Fase 5): filtra parcelas 2/3 no filtro Parcelada/Recorrente e preserva estado ao reabrir", async () => {
    authStorage.save(createMockToken("tx-tab"));
    const user = userEvent.setup();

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
            items: mockTransacoes,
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

    expect(screen.getByText("Supermercado")).toBeInTheDocument();
    expect(screen.getByText("Notebook (2/3)")).toBeInTheDocument();

    // Abre modal de filtros (botão com classe .transacao)
    const filtroBtn = document.querySelector("button.transacao") as HTMLButtonElement;
    await user.click(filtroBtn);

    await user.click(screen.getByRole("button", { name: "Recorrente" }));
    await user.click(screen.getByRole("button", { name: "Aplicar" }));

    // Supermercado (única) sai; Salário Mensal (isRecurring=true) e Notebook (2/3, parcelas=3) permanecem!
    expect(screen.queryByText("Supermercado")).not.toBeInTheDocument();
    expect(screen.getByText("Salário Mensal")).toBeInTheDocument();
    expect(screen.getByText("Notebook (2/3)")).toBeInTheDocument();

    // Reabre modal de filtros e confirma que o estado "Recorrente" continua ativo
    await user.click(filtroBtn);
    expect(screen.getByRole("button", { name: "Recorrente" })).toHaveClass("is-active");
  });

  it("PrivateRoute (Bug 4.3): acessar /dashboard deslogado inicia redirect OIDC sem disparar chamadas à Fin-API", async () => {
    const oidcClient = await import("../../src/Services/oidcClient");
    const loginRedirectSpy = vi
      .spyOn(oidcClient, "loginRedirect")
      .mockResolvedValueOnce();

    let chamadasFinApi = 0;
    server.use(
      http.get(`${API_URL}/api/*`, () => {
        chamadasFinApi += 1;
        return HttpResponse.json({ success: true, data: [] });
      }),
    );

    renderWithProviders(<Rotas />, {
      route: "/dashboard",
      preloadedState: {
        auth: {
          ...authenticatedAuthState,
          isAuthLoading: false,
          isAuthenticated: false,
          user: null,
        },
      },
    });

    await waitFor(() => {
      expect(loginRedirectSpy).toHaveBeenCalledWith("/dashboard");
    });
    expect(chamadasFinApi).toBe(0);
    loginRedirectSpy.mockRestore();
  });
});
