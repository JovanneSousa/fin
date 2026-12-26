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

  http.get(`${API_URL}/api/transacoes/saldo-resumo`, () =>
    HttpResponse.json({
      success: true,
      data: {
        realBalance: 3950,
        projectedBalance: 3650,
        pendingIncome: 0,
        pendingExpense: 300,
      },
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

  // Phase 0 endpoints
  http.patch(`${API_URL}/api/transacoes/:id/settle`, ({ params }) => {
    const found = mockTransacoes.find((t) => t.id === params.id) ?? mockTransacoes[0];
    return HttpResponse.json({
      success: true,
      data: { ...found, status: 1 },
    });
  }),

  http.post(`${API_URL}/api/transacoes/refund`, async ({ request }) => {
    const body = (await request.json()) as { relatedTransactionId: string; amount: number; refundDate: string; description?: string };
    return HttpResponse.json({
      success: true,
      data: {
        id: "tx-refund-1",
        titulo: body.description ?? "Estorno",
        valor: body.amount,
        categoriaId: mockTransacoes[0].categoriaId,
        dataMovimentacao: `${body.refundDate}T00:00:00Z`,
        isRecurring: false,
        type: 1,
        nature: 5,
        status: 1,
        relatedTransactionId: body.relatedTransactionId,
      },
    });
  }),

  http.get(`${API_URL}/api/recurrences`, () =>
    HttpResponse.json({
      success: true,
      data: [
        {
          id: "rec-1",
          type: 1,
          title: "Netflix",
          currentAmount: 39.9,
          frequency: 2,
          dayRule: 0,
          billingDay: 10,
          autoSettle: false,
          categoryId: "cat-1",
          categoryName: "Lazer",
          status: 0,
          startDate: "2026-01-01T00:00:00Z",
          amountHistory: [],
        },
      ],
    }),
  ),

  http.post(`${API_URL}/api/recurrences`, async ({ request }) => {
    const body = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json({
      success: true,
      data: {
        id: "rec-new",
        status: 0,
        amountHistory: [],
        currentAmount: body.amount,
        ...body,
      },
    });
  }),

  http.patch(`${API_URL}/api/recurrences/:id/pause`, ({ params }) =>
    HttpResponse.json({
      success: true,
      data: {
        id: String(params.id),
        type: 1,
        title: "Netflix",
        currentAmount: 39.9,
        frequency: 2,
        dayRule: 0,
        billingDay: 10,
        autoSettle: false,
        categoryId: "cat-1",
        categoryName: "Lazer",
        status: 1,
        startDate: "2026-01-01T00:00:00Z",
        amountHistory: [],
      },
    }),
  ),

  http.patch(`${API_URL}/api/recurrences/:id/resume`, ({ params }) =>
    HttpResponse.json({
      success: true,
      data: {
        id: String(params.id),
        type: 1,
        title: "Netflix",
        currentAmount: 39.9,
        frequency: 2,
        dayRule: 0,
        billingDay: 10,
        autoSettle: false,
        categoryId: "cat-1",
        categoryName: "Lazer",
        status: 0,
        startDate: "2026-01-01T00:00:00Z",
        amountHistory: [],
      },
    }),
  ),

  http.patch(`${API_URL}/api/recurrences/:id/cancel`, ({ params }) =>
    HttpResponse.json({
      success: true,
      data: {
        id: String(params.id),
        type: 1,
        title: "Netflix",
        currentAmount: 39.9,
        frequency: 2,
        dayRule: 0,
        billingDay: 10,
        autoSettle: false,
        categoryId: "cat-1",
        categoryName: "Lazer",
        status: 2,
        startDate: "2026-01-01T00:00:00Z",
        amountHistory: [],
      },
    }),
  ),

  http.patch(`${API_URL}/api/recurrences/:id/amount`, async ({ params, request }) => {
    const body = (await request.json()) as { newAmount: number };
    return HttpResponse.json({
      success: true,
      data: {
        id: String(params.id),
        type: 1,
        title: "Netflix",
        currentAmount: body.newAmount,
        frequency: 2,
        dayRule: 0,
        billingDay: 10,
        autoSettle: false,
        categoryId: "cat-1",
        categoryName: "Lazer",
        status: 0,
        startDate: "2026-01-01T00:00:00Z",
        amountHistory: [],
      },
    });
  }),

  http.get(`${API_URL}/api/installments`, ({ request }) => {
    const url = new URL(request.url);
    const statusParam = url.searchParams.get("status") ?? "active";
    const allPlans = [
      {
        id: "inst-1",
        originalDescription: "Notebook",
        totalAmount: 3000,
        totalInstallments: 10,
        settledInstallments: 2,
        competenceInstallmentNumber: 2,
        startDate: "2026-10-01T00:00:00Z",
        categoryId: "cat-1",
        categoryName: "Eletrônicos",
        status: 0,
        createdAt: "2026-10-01T00:00:00Z",
      },
      {
        id: "inst-2",
        originalDescription: "Curso Antigo",
        totalAmount: 500,
        totalInstallments: 5,
        settledInstallments: 5,
        startDate: "2025-01-01T00:00:00Z",
        categoryId: "cat-1",
        categoryName: "Educação",
        status: 1,
        createdAt: "2025-01-01T00:00:00Z",
      },
    ];
    const filtered =
      statusParam === "completed"
        ? allPlans.filter((p) => p.status === 1)
        : statusParam === "all"
          ? allPlans
          : allPlans.filter((p) => p.status === 0);

    return HttpResponse.json({
      success: true,
      data: filtered,
    });
  }),

  http.delete(`${API_URL}/api/installments/:id`, () =>
    HttpResponse.json({
      success: true,
      data: true,
    }),
  ),

  // Phase 1 endpoints — Cartões, Faturas e Resumo de Assinaturas
  http.get(`${API_URL}/api/recurrences/subscriptions-summary`, () =>
    HttpResponse.json({
      success: true,
      data: {
        activeCount: 2,
        monthlyTotal: 59.9,
        annualizedTotal: 718.8,
        items: [],
      },
    }),
  ),

  http.get(`${API_URL}/api/cards`, () =>
    HttpResponse.json({
      success: true,
      data: [
        {
          id: "card-1",
          name: "Nubank Ultravioleta",
          nickname: "Nubank",
          brand: 1,
          lastFourDigits: "1234",
          creditLimit: 5000,
          committedLimit: 900,
          availableLimit: 4100,
          closingDay: 10,
          dueDay: 17,
          bestPurchaseDay: 11,
          defaultWalletId: "wallet-1",
          isActive: true,
          currentInvoiceId: "inv-1",
          currentInvoiceCompetence: "2026-12",
          currentInvoiceAmount: 300,
        },
      ],
    }),
  ),

  http.post(`${API_URL}/api/cards`, async ({ request }) => {
    const body = (await request.json()) as Record<string, unknown>;
    const closingDay = Number(body.closingDay ?? 10);
    return HttpResponse.json({
      success: true,
      data: {
        id: "card-new",
        committedLimit: 0,
        availableLimit: Number(body.creditLimit ?? 1000),
        bestPurchaseDay: closingDay >= 31 ? 1 : closingDay + 1,
        defaultWalletId: "wallet-1",
        isActive: true,
        currentInvoiceCompetence: "2026-12",
        currentInvoiceAmount: 0,
        ...body,
      },
    });
  }),

  http.get(`${API_URL}/api/cards/:id/invoices/timeline`, () =>
    HttpResponse.json({
      success: true,
      data: [
        {
          id: "inv-1",
          competence: "2026-12",
          closingDate: "2026-12-10T00:00:00Z",
          dueDate: "2026-12-17T00:00:00Z",
          status: 0,
          totalAmount: 300,
          carriedOverAmount: 0,
          paidAmount: 0,
          remainingBalance: 300,
        },
      ],
    }),
  ),

  http.get(`${API_URL}/api/invoices/card/:cardId/competence/:competence`, ({ params }) =>
    HttpResponse.json({
      success: true,
      data: {
        id: "inv-1",
        creditCardId: String(params.cardId),
        creditCardName: "Nubank",
        competence: String(params.competence),
        closingDate: "2026-12-10T00:00:00Z",
        dueDate: "2026-12-17T00:00:00Z",
        status: 0,
        totalAmount: 300,
        carriedOverAmount: 0,
        netDueAmount: 300,
        paidAmount: 0,
        remainingBalance: 300,
        byCategory: [{ categoryId: "cat-1", categoryName: "Eletrônicos", amount: 300 }],
        items: [
          {
            id: "tx-inv-1",
            title: "Monitor 4K (1/3)",
            amount: 300,
            nature: 1,
            transactionDate: "2026-12-05T00:00:00Z",
            categoryId: "cat-1",
            categoryName: "Eletrônicos",
            installmentCurrent: 1,
            installmentsTotal: 3,
          },
        ],
        payments: [],
      },
    }),
  ),

  http.post(`${API_URL}/api/invoices/:id/pay`, async ({ params, request }) => {
    const body = (await request.json()) as { amount: number; paymentDate?: string };
    const remaining = Math.max(0, 300 - body.amount);
    const paidAt = body.paymentDate ?? "2026-12-17T12:00:00Z";
    return HttpResponse.json({
      success: true,
      data: {
        id: String(params.id),
        creditCardId: "card-1",
        creditCardName: "Nubank",
        competence: "2026-12",
        closingDate: "2026-12-10T00:00:00Z",
        dueDate: "2026-12-17T00:00:00Z",
        status: remaining === 0 ? 2 : 3,
        totalAmount: 300,
        carriedOverAmount: 0,
        netDueAmount: 300,
        paidAmount: body.amount,
        remainingBalance: remaining,
        byCategory: [],
        items: [],
        payments: [
          {
            id: "pay-1",
            walletId: "wallet-1",
            amount: body.amount,
            paidAt,
          },
        ],
      },
    });
  }),

  http.put(`${API_URL}/api/invoices/:id/payments/:paymentId`, async ({ params, request }) => {
    const body = (await request.json()) as { amount: number; paymentDate?: string };
    const remaining = Math.max(0, 300 - body.amount);
    const paidAt = body.paymentDate ?? "2026-12-18T12:00:00Z";
    return HttpResponse.json({
      success: true,
      data: {
        id: String(params.id),
        creditCardId: "card-1",
        creditCardName: "Nubank",
        competence: "2026-12",
        closingDate: "2026-12-10T00:00:00Z",
        dueDate: "2026-12-17T00:00:00Z",
        status: remaining === 0 ? 2 : 3,
        totalAmount: 300,
        carriedOverAmount: 0,
        netDueAmount: 300,
        paidAmount: body.amount,
        remainingBalance: remaining,
        byCategory: [],
        items: [],
        payments: [
          {
            id: String(params.paymentId),
            walletId: "wallet-1",
            amount: body.amount,
            paidAt,
          },
        ],
      },
    });
  }),

  http.delete(`${API_URL}/api/invoices/:id/payments/:paymentId`, ({ params }) =>
    HttpResponse.json({
      success: true,
      data: {
        id: String(params.id),
        creditCardId: "card-1",
        creditCardName: "Nubank",
        competence: "2026-12",
        closingDate: "2026-12-10T00:00:00Z",
        dueDate: "2026-12-17T00:00:00Z",
        status: 0,
        totalAmount: 300,
        carriedOverAmount: 0,
        netDueAmount: 300,
        paidAmount: 0,
        remainingBalance: 300,
        byCategory: [],
        items: [],
        payments: [],
      },
    }),
  ),
];
