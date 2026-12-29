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

  // Phase 2A — Wallets & Reserves endpoints
  http.get(`${API_URL}/api/wallets`, () =>
    HttpResponse.json({
      success: true,
      data: [
        {
          id: "wallet-1",
          name: "Carteira Principal",
          nickname: "Principal",
          type: 0,
          initialBalance: 1000,
          realBalance: 1500,
          reservedBalance: 300,
          availableBalance: 1200,
          projectedBalance: 1500,
          isDefault: true,
          isActive: true,
          reserves: [
            {
              id: "res-1",
              walletId: "wallet-1",
              name: "Reserva de Emergência",
              currentAmount: 300,
              targetAmount: 1000,
              progressPercentage: 30,
              isActive: true,
            },
          ],
        },
        {
          id: "wallet-2",
          name: "Conta Nubank",
          nickname: "Nubank",
          type: 3,
          initialBalance: 200,
          realBalance: 450,
          reservedBalance: 0,
          availableBalance: 450,
          projectedBalance: 450,
          isDefault: false,
          isActive: true,
          reserves: [],
        },
      ],
    }),
  ),

  http.post(`${API_URL}/api/wallets`, async ({ request }) => {
    const body = (await request.json()) as {
      name: string;
      nickname?: string;
      type: number;
      initialBalance: number;
    };
    return HttpResponse.json({
      success: true,
      data: {
        id: "wallet-new",
        name: body.name,
        nickname: body.nickname ?? null,
        type: body.type,
        initialBalance: body.initialBalance,
        realBalance: body.initialBalance,
        reservedBalance: 0,
        availableBalance: body.initialBalance,
        projectedBalance: body.initialBalance,
        isDefault: false,
        isActive: true,
        reserves: [],
      },
    });
  }),

  http.post(`${API_URL}/api/wallets/transfer`, async ({ request }) => {
    const body = (await request.json()) as {
      sourceWalletId: string;
      destinationWalletId: string;
      amount: number;
    };
    return HttpResponse.json({
      success: true,
      data: {
        debitTransactionId: "tx-tr-out",
        creditTransactionId: "tx-tr-in",
        sourceWallet: {
          id: body.sourceWalletId,
          name: "Carteira Principal",
          nickname: "Principal",
          type: 0,
          initialBalance: 1000,
          realBalance: 1500 - body.amount,
          reservedBalance: 300,
          availableBalance: 1200 - body.amount,
          projectedBalance: 1500 - body.amount,
          isDefault: true,
          isActive: true,
          reserves: [],
        },
        destinationWallet: {
          id: body.destinationWalletId,
          name: "Conta Nubank",
          nickname: "Nubank",
          type: 3,
          initialBalance: 200,
          realBalance: 450 + body.amount,
          reservedBalance: 0,
          availableBalance: 450 + body.amount,
          projectedBalance: 450 + body.amount,
          isDefault: false,
          isActive: true,
          reserves: [],
        },
      },
    });
  }),

  http.post(`${API_URL}/api/wallets/:id/adjust-balance`, async ({ params, request }) => {
    const body = (await request.json()) as { targetRealBalance: number };
    return HttpResponse.json({
      success: true,
      data: {
        adjustmentTransactionId: "tx-adj-1",
        delta: body.targetRealBalance - 1500,
        wallet: {
          id: String(params.id),
          name: "Carteira Principal",
          nickname: "Principal",
          type: 0,
          initialBalance: 1000,
          realBalance: body.targetRealBalance,
          reservedBalance: 300,
          availableBalance: body.targetRealBalance - 300,
          projectedBalance: body.targetRealBalance,
          isDefault: true,
          isActive: true,
          reserves: [],
        },
      },
    });
  }),

  http.post(`${API_URL}/api/wallets/:id/reserves`, async ({ params, request }) => {
    const body = (await request.json()) as {
      name: string;
      targetAmount?: number;
      initialAmount?: number;
    };
    return HttpResponse.json({
      success: true,
      data: {
        id: "res-new",
        walletId: String(params.id),
        name: body.name,
        currentAmount: body.initialAmount ?? 0,
        targetAmount: body.targetAmount ?? null,
        progressPercentage:
          body.targetAmount && body.initialAmount
            ? Math.min(100, (body.initialAmount / body.targetAmount) * 100)
            : null,
        isActive: true,
      },
    });
  }),

  http.put(`${API_URL}/api/wallets/:id/reserves/:reserveId`, async ({ params, request }) => {
    const body = (await request.json()) as {
      name: string;
      targetAmount?: number | null;
    };
    return HttpResponse.json({
      success: true,
      data: {
        id: String(params.reserveId),
        walletId: String(params.id),
        name: body.name,
        currentAmount: 300,
        targetAmount: body.targetAmount ?? null,
        progressPercentage: body.targetAmount
          ? Math.min(100, (300 / body.targetAmount) * 100)
          : null,
        isActive: true,
      },
    });
  }),

  http.post(`${API_URL}/api/wallets/:id/reserves/:reserveId/allocate`, async ({ params, request }) => {
    const body = (await request.json()) as { amount: number };
    return HttpResponse.json({
      success: true,
      data: {
        id: String(params.reserveId),
        walletId: String(params.id),
        name: "Reserva de Emergência",
        currentAmount: 300 + body.amount,
        targetAmount: 1000,
        progressPercentage: ((300 + body.amount) / 1000) * 100,
        isActive: true,
      },
    });
  }),

  http.post(`${API_URL}/api/wallets/:id/reserves/:reserveId/redeem`, async ({ params, request }) => {
    const body = (await request.json()) as { amount: number };
    return HttpResponse.json({
      success: true,
      data: {
        id: String(params.reserveId),
        walletId: String(params.id),
        name: "Reserva de Emergência",
        currentAmount: Math.max(0, 300 - body.amount),
        targetAmount: 1000,
        progressPercentage: (Math.max(0, 300 - body.amount) / 1000) * 100,
        isActive: true,
      },
    });
  }),

  http.delete(`${API_URL}/api/wallets/:id/reserves/:reserveId`, () =>
    HttpResponse.json({ success: true, data: true }),
  ),

  http.delete(`${API_URL}/api/wallets/:id`, () =>
    HttpResponse.json({ success: true, data: true }),
  ),

  // Phase 3 — Reports & Monthly Snapshots
  http.get(`${API_URL}/api/reports/net-worth`, () =>
    HttpResponse.json({
      success: true,
      data: {
        totalCash: 6000,
        availableCash: 4500,
        reservedCash: 1500,
        investmentsTotal: 0,
        creditCardPassives: 1000,
        activeDebtsTotal: 0,
        netWorth: 5000,
        liquidityDistribution: [
          { key: "available_cash", label: "Caixa livre", amount: 4500, percentage: 64.29, isLiability: false },
          { key: "reserved_cash", label: "Caixinhas (reservas)", amount: 1500, percentage: 21.43, isLiability: false },
          { key: "credit_card_passives", label: "Passivos de cartão", amount: 1000, percentage: 14.28, isLiability: true },
        ],
        walletBreakdown: [
          { walletId: "wallet-1", name: "Principal", type: 0, realBalance: 6000, reservedBalance: 1500, availableBalance: 4500 },
        ],
        history: [
          { competence: "2026-11", totalCash: 5200, availableCash: 3700, reservedCash: 1500, investmentsTotal: 0, creditCardPassives: 800, activeDebtsTotal: 0, netWorth: 4400, totalIncome: 5000, totalExpense: 3000, savingsAmount: 2000, savingsRate: 40, calculatedAt: "2026-11-30T23:59:59Z" },
          { competence: "2026-12", totalCash: 6000, availableCash: 4500, reservedCash: 1500, investmentsTotal: 0, creditCardPassives: 1000, activeDebtsTotal: 0, netWorth: 5000, totalIncome: 5500, totalExpense: 3200, savingsAmount: 2300, savingsRate: 41.82, calculatedAt: "2026-12-28T12:00:00Z" },
        ],
      },
    }),
  ),

  http.post(`${API_URL}/api/reports/snapshots/recalculate`, () =>
    HttpResponse.json({
      success: true,
      data: {
        competence: "2026-12",
        totalCash: 6000,
        availableCash: 4500,
        reservedCash: 1500,
        investmentsTotal: 0,
        creditCardPassives: 1000,
        activeDebtsTotal: 0,
        netWorth: 5000,
        totalIncome: 5500,
        totalExpense: 3200,
        savingsAmount: 2300,
        savingsRate: 41.82,
        calculatedAt: new Date().toISOString(),
      },
    }),
  ),

  http.get(`${API_URL}/api/reports/cash-flow-forecast`, ({ request }) => {
    const url = new URL(request.url);
    const months = Number(url.searchParams.get("months") ?? "6");
    return HttpResponse.json({
      success: true,
      data: {
        horizonMonths: months,
        walletId: null,
        openingBalance: 1000,
        lowestProjectedBalance: -200,
        hasNegativeBalanceRisk: true,
        firstNegativeMonth: "2027-01",
        months: [
          { competence: "2026-12", openingBalance: 1000, scheduledIncome: 500, projectedRecurringIncome: 0, totalInflows: 500, scheduledExpense: 300, invoicesDue: 600, projectedRecurringExpense: 200, totalOutflows: 1100, netFlow: -600, closingBalance: 400, isNegativeRisk: false },
          { competence: "2027-01", openingBalance: 400, scheduledIncome: 0, projectedRecurringIncome: 0, totalInflows: 0, scheduledExpense: 0, invoicesDue: 400, projectedRecurringExpense: 200, totalOutflows: 600, netFlow: -600, closingBalance: -200, isNegativeRisk: true },
        ],
      },
    });
  }),

  http.get(`${API_URL}/api/reports/financial-health`, () =>
    HttpResponse.json({
      success: true,
      data: {
        competence: "2026-12",
        totalIncome: 5000,
        totalExpense: 2500,
        fixedExpenses: 1500,
        variableExpenses: 1000,
        fixedExpenseRatio: 60,
        committedIncomeRatio: 30,
        savingsAmount: 2500,
        savingsRate: 50,
        healthStatus: "Healthy",
        insights: ["Excelente taxa de poupança (50,0%) na competência 2026-12."],
      },
    }),
  ),

  http.get(`${API_URL}/api/reports/calendar`, ({ request }) => {
    const url = new URL(request.url);
    const year = Number(url.searchParams.get("year") ?? "2026");
    const month = Number(url.searchParams.get("month") ?? "12");
    return HttpResponse.json({
      success: true,
      data: {
        year,
        month,
        competence: `${year}-${String(month).padStart(2, "0")}`,
        totalInflows: 5000,
        totalOutflows: 1200,
        days: [
          {
            date: `${year}-${String(month).padStart(2, "0")}-15`,
            day: 15,
            totalInflows: 0,
            totalOutflows: 1200,
            events: [
              {
                id: "ev-1",
                eventType: "InvoiceDue",
                title: "Fatura Nubank (2026-12)",
                amount: 1200,
                isInflow: false,
                date: `${year}-${String(month).padStart(2, "0")}-15`,
                status: "Open",
                creditCardName: "Nubank",
              },
            ],
          },
        ],
      },
    });
  }),

  http.get(`${API_URL}/api/reports/comparative`, ({ request }) => {
    const url = new URL(request.url);
    const regime = Number(url.searchParams.get("regime") ?? "0");
    return HttpResponse.json({
      success: true,
      data: {
        startDate: "2026-07-01T00:00:00Z",
        endDate: "2026-12-31T00:00:00Z",
        regime,
        totalIncome: 5000,
        totalExpense: 2500,
        netResult: 2500,
        previousPeriod: {
          previousStartDate: "2026-01-01T00:00:00Z",
          previousEndDate: "2026-06-30T00:00:00Z",
          previousIncome: 4500,
          previousExpense: 2200,
          previousNetResult: 2300,
          incomeChangePercent: 11.11,
          expenseChangePercent: 13.64,
        },
        monthlySeries: [
          { competence: "2026-11", income: 4800, expense: 2400, netResult: 2400, incomeVariationPercent: null, expenseVariationPercent: null },
          { competence: "2026-12", income: 5000, expense: 2500, netResult: 2500, incomeVariationPercent: 4.17, expenseVariationPercent: 4.17 },
        ],
        categoryDre: [
          { categoryId: "cat-1", categoryName: "Salário", type: 0, amount: 5000, sharePercent: 100 },
          { categoryId: "cat-2", categoryName: "Moradia", type: 1, amount: 1500, sharePercent: 60 },
        ],
      },
    });
  }),

  // Phase 4 endpoints — Orçamentos, Regra 50/30/20 e Metas Inteligentes
  http.get(`${API_URL}/api/budgets`, ({ request }) => {
    const url = new URL(request.url);
    const competence = url.searchParams.get("competence") ?? "2026-12";
    return HttpResponse.json({
      success: true,
      data: {
        competence,
        totalPlanned: 1500,
        totalSpent: 1200,
        totalRemaining: 300,
        overallUsagePercent: 80,
        normalCount: 0,
        warningCount: 1,
        exceededCount: 1,
        items: [
          {
            id: "bud-1",
            categoryId: "cat-2",
            categoryName: "Moradia",
            allocationBucket: 1,
            competence,
            plannedAmount: 1000,
            spentAmount: 850,
            remainingAmount: 150,
            usagePercent: 85,
            warningThresholdPercent: 80,
            status: 2,
          },
          {
            id: "bud-2",
            categoryId: "cat-3",
            categoryName: "Lazer",
            allocationBucket: 2,
            competence,
            plannedAmount: 500,
            spentAmount: 350,
            remainingAmount: 150,
            usagePercent: 70,
            warningThresholdPercent: 80,
            status: 1,
          },
        ],
      },
    });
  }),

  http.post(`${API_URL}/api/budgets`, async ({ request }) => {
    const body = (await request.json()) as {
      categoryId: string;
      competence: string;
      plannedAmount: number;
      warningThresholdPercent?: number;
    };
    return HttpResponse.json({
      success: true,
      data: {
        id: "bud-new",
        categoryId: body.categoryId,
        categoryName: "Alimentação",
        competence: body.competence,
        plannedAmount: body.plannedAmount,
        spentAmount: 0,
        remainingAmount: body.plannedAmount,
        usagePercent: 0,
        warningThresholdPercent: body.warningThresholdPercent ?? 80,
        status: 1,
      },
    });
  }),

  http.put(`${API_URL}/api/budgets/:id`, async ({ params, request }) => {
    const body = (await request.json()) as {
      plannedAmount: number;
      warningThresholdPercent?: number;
    };
    return HttpResponse.json({
      success: true,
      data: {
        id: String(params.id),
        categoryId: "cat-2",
        categoryName: "Moradia",
        competence: "2026-12",
        plannedAmount: body.plannedAmount,
        spentAmount: 850,
        remainingAmount: body.plannedAmount - 850,
        usagePercent: 50,
        warningThresholdPercent: body.warningThresholdPercent ?? 80,
        status: 1,
      },
    });
  }),

  http.delete(`${API_URL}/api/budgets/:id`, () =>
    HttpResponse.json({ success: true, data: true }),
  ),

  http.post(`${API_URL}/api/budgets/copy-previous`, async ({ request }) => {
    const body = (await request.json()) as {
      targetCompetence: string;
      overwrite: boolean;
    };
    return HttpResponse.json({
      success: true,
      data: {
        sourceCompetence: "2026-11",
        targetCompetence: body.targetCompetence,
        copiedCount: 2,
        overwrittenCount: body.overwrite ? 1 : 0,
        skippedCount: body.overwrite ? 0 : 1,
        items: [],
      },
    });
  }),

  http.get(`${API_URL}/api/budgets/allocation-rule`, () =>
    HttpResponse.json({
      success: true,
      data: {
        id: "rule-1",
        essentialPercent: 50,
        wantPercent: 30,
        savingsPercent: 20,
        monthlyIncomeTarget: 5000,
        isCustomized: true,
        updatedAt: "2026-12-01T00:00:00Z",
      },
    }),
  ),

  http.put(`${API_URL}/api/budgets/allocation-rule`, async ({ request }) => {
    const body = (await request.json()) as {
      essentialPercent: number;
      wantPercent: number;
      savingsPercent: number;
      monthlyIncomeTarget?: number | null;
    };
    return HttpResponse.json({
      success: true,
      data: {
        id: "rule-1",
        essentialPercent: body.essentialPercent,
        wantPercent: body.wantPercent,
        savingsPercent: body.savingsPercent,
        monthlyIncomeTarget: body.monthlyIncomeTarget ?? null,
        isCustomized: true,
        updatedAt: "2026-12-10T00:00:00Z",
      },
    });
  }),

  http.get(`${API_URL}/api/budgets/allocation-rule/summary`, ({ request }) => {
    const url = new URL(request.url);
    const competence = url.searchParams.get("competence") ?? "2026-12";
    return HttpResponse.json({
      success: true,
      data: {
        competence,
        rule: {
          id: "rule-1",
          essentialPercent: 50,
          wantPercent: 30,
          savingsPercent: 20,
          monthlyIncomeTarget: 5000,
          isCustomized: true,
          updatedAt: "2026-12-01T00:00:00Z",
        },
        totalIncome: 5000,
        totalExpense: 3200,
        incomeBase: 5000,
        incomeBaseSource: "Actual",
        buckets: [
          {
            bucket: 1,
            label: "Essenciais",
            targetPercent: 50,
            plannedAmount: 2500,
            realizedAmount: 2000,
            realizedPercentOfIncome: 40,
            varianceAmount: -500,
            variancePercent: -10,
            status: "OnTarget",
          },
          {
            bucket: 2,
            label: "Desejos",
            targetPercent: 30,
            plannedAmount: 1500,
            realizedAmount: 900,
            realizedPercentOfIncome: 18,
            varianceAmount: -600,
            variancePercent: -12,
            status: "OnTarget",
          },
          {
            bucket: 3,
            label: "Poupança e Investimentos",
            targetPercent: 20,
            plannedAmount: 1000,
            realizedAmount: 1800,
            realizedPercentOfIncome: 36,
            varianceAmount: 800,
            variancePercent: 16,
            status: "OnTarget",
          },
        ],
        unclassifiedAmount: 300,
        unclassifiedPercentOfIncome: 6,
        unclassifiedCategories: [
          {
            categoryId: "cat-uncl",
            categoryName: "Outros Gastos",
            amount: 300,
          },
        ],
      },
    });
  }),

  http.get(`${API_URL}/api/goals`, () =>
    HttpResponse.json({
      success: true,
      data: {
        totalGoals: 2,
        activeCount: 2,
        completedCount: 0,
        overdueCount: 0,
        totalTargetAmount: 15000,
        totalCurrentAmount: 6500,
        overallProgressPercent: 43.33,
        items: [
          {
            id: "goal-1",
            name: "Viagem Japão",
            nickname: "Japão",
            description: "Férias de inverno",
            targetAmount: 10000,
            currentAmount: 4000,
            remainingAmount: 6000,
            progressPercent: 40,
            startDate: "2026-01-01T00:00:00Z",
            targetDate: "2027-06-01T00:00:00Z",
            remainingDays: 180,
            suggestedMonthlyContribution: 1000,
            paceStatus: 2,
            linkType: 1,
            status: 1,
            createdAt: "2026-01-01T00:00:00Z",
            updatedAt: "2026-12-01T00:00:00Z",
          },
          {
            id: "goal-2",
            name: "Reserva de Emergência",
            targetAmount: 5000,
            currentAmount: 2500,
            remainingAmount: 2500,
            progressPercent: 50,
            startDate: "2026-01-01T00:00:00Z",
            targetDate: null,
            remainingDays: null,
            suggestedMonthlyContribution: null,
            paceStatus: 2,
            linkType: 3,
            walletId: "w-1",
            walletName: "Carteira Principal",
            walletReserveId: "res-1",
            walletReserveName: "Caixinha Emergência",
            status: 1,
            createdAt: "2026-01-01T00:00:00Z",
            updatedAt: "2026-12-01T00:00:00Z",
          },
        ],
      },
    }),
  ),

  http.get(`${API_URL}/api/goals/:id`, ({ params }) =>
    HttpResponse.json({
      success: true,
      data: {
        id: String(params.id),
        name: "Viagem Japão",
        nickname: "Japão",
        description: "Férias de inverno",
        targetAmount: 10000,
        currentAmount: 4000,
        remainingAmount: 6000,
        progressPercent: 40,
        startDate: "2026-01-01T00:00:00Z",
        targetDate: "2027-06-01T00:00:00Z",
        remainingDays: 180,
        suggestedMonthlyContribution: 1000,
        paceStatus: 2,
        linkType: 1,
        status: 1,
        createdAt: "2026-01-01T00:00:00Z",
        updatedAt: "2026-12-01T00:00:00Z",
        contributions: [
          {
            id: "contrib-1",
            goalId: String(params.id),
            type: 1,
            amount: 4000,
            date: "2026-06-01T00:00:00Z",
            notes: "Saldo inicial",
            createdAt: "2026-06-01T00:00:00Z",
          },
        ],
      },
    }),
  ),

  http.post(`${API_URL}/api/goals/:id/contribute`, async ({ params, request }) => {
    const body = (await request.json()) as { amount: number; notes?: string | null };
    return HttpResponse.json({
      success: true,
      data: {
        id: String(params.id),
        name: "Viagem Japão",
        targetAmount: 10000,
        currentAmount: 4000 + body.amount,
        remainingAmount: Math.max(0, 6000 - body.amount),
        progressPercent: 45,
        startDate: "2026-01-01T00:00:00Z",
        targetDate: "2027-06-01T00:00:00Z",
        remainingDays: 180,
        suggestedMonthlyContribution: 900,
        paceStatus: 2,
        linkType: 1,
        status: 1,
        createdAt: "2026-01-01T00:00:00Z",
        updatedAt: "2026-12-10T00:00:00Z",
        contributions: [
          {
            id: "contrib-2",
            goalId: String(params.id),
            type: 1,
            amount: body.amount,
            date: "2026-12-10T00:00:00Z",
            notes: body.notes ?? null,
            createdAt: "2026-12-10T00:00:00Z",
          },
        ],
      },
    });
  }),

  http.post(`${API_URL}/api/goals/:id/withdraw`, async ({ params, request }) => {
    const body = (await request.json()) as { amount: number };
    return HttpResponse.json({
      success: true,
      data: {
        id: String(params.id),
        name: "Viagem Japão",
        targetAmount: 10000,
        currentAmount: Math.max(0, 4000 - body.amount),
        remainingAmount: 6000 + body.amount,
        progressPercent: 35,
        startDate: "2026-01-01T00:00:00Z",
        targetDate: "2027-06-01T00:00:00Z",
        remainingDays: 180,
        suggestedMonthlyContribution: 1100,
        paceStatus: 2,
        linkType: 1,
        status: 1,
        createdAt: "2026-01-01T00:00:00Z",
        updatedAt: "2026-12-10T00:00:00Z",
        contributions: [],
      },
    });
  }),

  http.delete(`${API_URL}/api/goals/:id`, () =>
    HttpResponse.json({ success: true, data: true }),
  ),

  http.delete(`${API_URL}/api/goals/:goalId/contributions/:contributionId`, ({ params }) =>
    HttpResponse.json({
      success: true,
      data: {
        id: String(params.goalId),
        name: "Viagem Japão",
        targetAmount: 10000,
        currentAmount: 0,
        remainingAmount: 10000,
        progressPercent: 0,
        startDate: "2026-01-01T00:00:00Z",
        targetDate: "2027-06-01T00:00:00Z",
        remainingDays: 180,
        suggestedMonthlyContribution: 1600,
        paceStatus: 3,
        linkType: 1,
        status: 1,
        createdAt: "2026-01-01T00:00:00Z",
        updatedAt: "2026-12-10T00:00:00Z",
        contributions: [],
      },
    }),
  ),
];
