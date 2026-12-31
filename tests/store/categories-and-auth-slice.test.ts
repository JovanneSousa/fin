import { describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { server } from "../mocks/server";
import {
  API_URL,
  AUTH_URL,
  createMockToken,
  mockCores,
  mockIcones,
} from "../mocks/fixtures";
import { createTestStore } from "../helpers/renderWithProviders";
import { authStorage } from "../../src/Services/authStorage";
import {
  deleteCategories,
  getCategories,
  getCores,
  getIcones,
  postCategories,
  updateCategoria,
} from "../../src/Store/reducers/categories";
import {
  clearState,
  emitirRecoveryToken,
  logout,
  refreshUsuario,
  registrarUsuario,
} from "../../src/Store/reducers/auth";
import { getUserData } from "../../src/Store/reducers/user";
import { TransactionType } from "../../src/Utils/Enums/Transacao";

describe("categoriesSlice — Tipos 0/1, Hidratação e Atualização em Memória (Domínio 3)", () => {
  it("3.1 & 3.2: cria categorias na aba correta, reconcilia ícone/cor e move de lista ao trocar tipo", async () => {
    authStorage.save(createMockToken("cat"));
    const store = createTestStore();

    await Promise.all([
      store.dispatch(getCategories()),
      store.dispatch(getIcones()),
      store.dispatch(getCores()),
    ]);

    expect(store.getState().categories.items.receita).toHaveLength(1);
    expect(store.getState().categories.items.despesa).toHaveLength(2);

    // Criar categoria de Receita (0) com icone/cor nulos no retorno da API
    await store.dispatch(
      postCategories({
        name: "Dividendos",
        type: TransactionType.Renda,
        iconId: mockIcones[2].id,
        colorId: mockCores[0].id,
      }),
    );

    const receitas = store.getState().categories.items.receita;
    expect(receitas).toHaveLength(2);
    expect(receitas[1].name).toBe("Dividendos");
    expect(receitas[1].icon.id).toBe(mockIcones[2].id);
    expect(receitas[1].color.id).toBe(mockCores[0].id);

    // Editar Transporte (Despesa -> Receita) com novo ícone/cor mesmo se API retornar antigos
    await store.dispatch(
      updateCategoria({
        id: "cat-desp-2",
        categoria: {
          name: "Reembolso Viagem",
          type: TransactionType.Renda,
          iconId: mockIcones[2].id,
          colorId: mockCores[0].id,
        },
      }),
    );

    expect(store.getState().categories.items.despesa).toHaveLength(1);
    const movida = store
      .getState()
      .categories.items.receita.find((c) => c.id === "cat-desp-2");
    expect(movida?.name).toBe("Reembolso Viagem");
    expect(movida?.icon.id).toBe(mockIcones[2].id);
    expect(movida?.color.id).toBe(mockCores[0].id);
  });

  it("expõe errorDelete quando a fin-api impede excluir categoria vinculada a transações", async () => {
    authStorage.save(createMockToken("cat-del"));
    const store = createTestStore();
    await store.dispatch(getCategories());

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

    await store.dispatch(deleteCategories("cat-desp-1"));
    expect(store.getState().categories.errorDelete).toBe(
      "Não é possível deletar uma categoria associada a transações.",
    );
    expect(store.getState().categories.items.despesa).toHaveLength(2);
  });
});

describe("authSlice & authMiddleware — Sessão, Fluxos Públicos e Logout Global (Domínio 4)", () => {
  it("4.1: refreshUsuario salva JWT, refreshToken rotacionado e user no localStorage", async () => {
    authStorage.save(createMockToken("inicial"));
    const store = createTestStore();

    await store.dispatch(
      refreshUsuario({ refreshToken: "refresh-token-inicial", system: "fin" }),
    );

    expect(store.getState().auth.isAuthenticated).toBe(true);
    expect(localStorage.getItem("token")).toBe("jwt-access-refreshed");
    expect(localStorage.getItem("refreshToken")).toBe("refresh-token-refreshed");
    expect(localStorage.getItem("token")).not.toBe("[object Object]");
  });

  it("4.2: registrarUsuario e emitirRecoveryToken NÃO autenticam o usuário", async () => {
    const store = createTestStore();
    expect(store.getState().auth.isAuthenticated).toBe(false);

    await store.dispatch(
      registrarUsuario({
        nome: "Novo",
        email: "novo@fin.test",
        password: "Password@1",
        confirmPassword: "Password@1",
      }),
    );
    expect(store.getState().auth.isAuthenticated).toBe(false);
    expect(store.getState().auth.register.success).toBe(
      "Usuário cadastrado com sucesso",
    );

    await store.dispatch(emitirRecoveryToken({ email: "novo@fin.test" }));
    expect(store.getState().auth.isAuthenticated).toBe(false);
    expect(store.getState().auth.forgot.success).toBe(
      "Verifique o email para prosseguir!",
    );
  });

  it("4.3: authMiddleware ignora usuário deslogado e logout reseta auth, categories e usuarios", async () => {
    let refreshDisparado = false;
    server.use(
      http.post(`${AUTH_URL}/api/auth/refresh-token`, () => {
        refreshDisparado = true;
        return HttpResponse.json({
          success: true,
          data: { token: createMockToken("nao-deveria") },
        });
      }),
    );

    const store = createTestStore();
    store.dispatch(clearState());
    expect(refreshDisparado).toBe(false);

    // Autentica, carrega usuário e categorias, depois desloga
    authStorage.save(createMockToken("sessao"));
    await store.dispatch(getCategories());
    await store.dispatch(getUserData());
    expect(store.getState().usuarios.fetch.user?.name).toBe("Jovanne");

    store.dispatch(logout());
    expect(store.getState().auth.isAuthenticated).toBe(false);
    expect(store.getState().categories.items.despesa).toHaveLength(0);
    expect(store.getState().usuarios.fetch.user).toBeNull();
    expect(localStorage.getItem("refreshToken")).toBeNull();
  });
});
