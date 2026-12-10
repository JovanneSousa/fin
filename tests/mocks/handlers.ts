import { http, HttpResponse } from "msw";
import {
  API_URL,
  AUTH_URL,
  createMockToken,
  mockCategorias,
  mockComparativo,
  mockCores,
  mockIcones,
  mockTransacoes,
} from "./fixtures";
import type { CreateTransactionRequest, Transacao } from "../../src/Store/reducers/transactions";
import type { CategoriaFormData } from "../../src/validations/categoriaSchema";

export const handlers = [
  // Auth.Api
  http.post(`${AUTH_URL}/api/auth/login`, () =>
    HttpResponse.json({
      success: true,
      data: { token: createMockToken("login") },
    }),
  ),

  http.post(`${AUTH_URL}/api/auth/registrar`, () =>
    HttpResponse.json({
      success: true,
      data: true,
    }),
  ),

  http.post(`${AUTH_URL}/api/auth/forgot-password`, () =>
    HttpResponse.json({
      success: true,
      data: true,
    }),
  ),

  http.post(`${AUTH_URL}/api/auth/reset-pass`, () =>
    HttpResponse.json({
      success: true,
      data: true,
    }),
  ),

  http.post(`${AUTH_URL}/api/auth/refresh-token`, () =>
    HttpResponse.json({
      success: true,
      data: { token: createMockToken("refreshed") },
    }),
  ),

  // Fin-API — Transações
  http.get(`${API_URL}/api/transacoes/periodo`, () =>
    HttpResponse.json({
      success: true,
      data: mockTransacoes,
    }),
  ),

  http.get(`${API_URL}/api/transacoes/saldo`, () =>
    HttpResponse.json({
      success: true,
      data: 3950,
    }),
  ),

  http.get(`${API_URL}/api/transacoes/saldo-mes`, () =>
    HttpResponse.json({
      success: true,
      data: mockComparativo,
    }),
  ),

  http.get(`${API_URL}/api/transacoes/:id`, ({ params }) => {
    const found = mockTransacoes.find((t) => t.id === params.id) ?? mockTransacoes[0];
    return HttpResponse.json({
      success: true,
      data: found,
    });
  }),

  http.post(`${API_URL}/api/transacoes/novo`, async ({ request }) => {
    const body = (await request.json()) as CreateTransactionRequest;
    const created: Transacao = {
      id: "tx-created",
      titulo: body.description,
      valor: body.amount,
      categoriaId: body.categoryId,
      dataMovimentacao: `${body.transactionDate}T00:00:00Z`,
      isRecurring: body.isRecurring,
      parcelas: body.parcelas,
      type: body.type,
    };
    return HttpResponse.json({
      success: true,
      data: created,
    });
  }),

  http.put(`${API_URL}/api/transacoes/:id`, async ({ request, params }) => {
    const body = (await request.json()) as Transacao;
    return HttpResponse.json({
      success: true,
      data: {
        ...body,
        id: String(params.id),
      },
    });
  }),

  http.delete(`${API_URL}/api/transacoes/:id`, () =>
    HttpResponse.json({
      success: true,
      data: true,
    }),
  ),

  // Fin-API — Categorias
  http.get(`${API_URL}/api/categories`, () =>
    HttpResponse.json({
      success: true,
      data: mockCategorias,
    }),
  ),

  http.get(`${API_URL}/api/categories/icones`, () =>
    HttpResponse.json({
      success: true,
      data: mockIcones,
    }),
  ),

  http.get(`${API_URL}/api/categories/cores`, () =>
    HttpResponse.json({
      success: true,
      data: mockCores,
    }),
  ),

  http.get(`${API_URL}/api/categories/:id`, ({ params }) => {
    const found = mockCategorias.find((c) => c.id === params.id) ?? mockCategorias[0];
    return HttpResponse.json({
      success: true,
      data: found,
    });
  }),

  http.post(`${API_URL}/api/categories`, async ({ request }) => {
    const body = (await request.json()) as CategoriaFormData;
    return HttpResponse.json({
      success: true,
      data: {
        id: "cat-created",
        name: body.name,
        type: Number(body.type),
        iconId: body.iconId,
        corId: body.corId,
        icone: null,
        cor: null,
        isDefault: false,
      },
    });
  }),

  http.put(`${API_URL}/api/categories/atualizar/:id`, async ({ request, params }) => {
    const body = (await request.json()) as CategoriaFormData;
    return HttpResponse.json({
      success: true,
      data: {
        id: String(params.id),
        name: body.name,
        type: Number(body.type),
        iconId: body.iconId,
        corId: body.corId,
        icone: mockIcones[0],
        cor: mockCores[0],
      },
    });
  }),

  http.delete(`${API_URL}/api/categories/:id`, () =>
    HttpResponse.json({
      success: true,
      data: true,
    }),
  ),

  // Fin-API — Usuário
  http.get(`${API_URL}/api/usuarios`, () =>
    HttpResponse.json({
      success: true,
      data: {
        id: "user-1",
        nome: "Jovanne",
        email: "jovanne@fin.test",
      },
    }),
  ),
];
