import type { Category, Cor, Icone } from "../../src/Store/reducers/categories";
import type { SaldoMes, Transacao } from "../../src/Store/reducers/transactions";
import type { LoginResponse } from "../../src/Store/reducers/auth";
import { TransactionType } from "../../src/Utils/Enums/Transacao";
import { formatarDataISO, ultimoDiaMesAtual } from "../../src/Utils/Datas";

export const API_URL = "http://localhost:3000/fin-api";
export const AUTH_URL = "http://localhost:3000/auth-api";

export const mockIcones: Icone[] = [
  { id: "ico-1", name: "Casa", url: "faHouse" as Icone["url"] },
  { id: "ico-2", name: "Mercado", url: "faCartShopping" as Icone["url"] },
  { id: "ico-3", name: "Salário", url: "faMoneyBill" as Icone["url"] },
];

export const mockCores: Cor[] = [
  { id: "cor-1", url: "#2ecc71" },
  { id: "cor-2", url: "#e74c3c" },
  { id: "cor-3", url: "#9b59b6" },
];

export const mockCategorias: Category[] = [
  {
    id: "cat-desp-1",
    name: "Alimentação",
    type: TransactionType.Despesa,
    iconId: "ico-2",
    icon: mockIcones[1],
    colorId: "cor-2",
    color: mockCores[1],
    isDefault: true,
  },
  {
    id: "cat-desp-2",
    name: "Transporte",
    type: TransactionType.Despesa,
    iconId: "ico-1",
    icon: mockIcones[0],
    colorId: "cor-3",
    color: mockCores[2],
    isDefault: false,
  },
  {
    id: "cat-rec-1",
    name: "Salário",
    type: TransactionType.Renda,
    iconId: "ico-3",
    icon: mockIcones[2],
    colorId: "cor-1",
    color: mockCores[0],
    isDefault: true,
  },
];

const fimMes = ultimoDiaMesAtual();
const ano = fimMes.getFullYear();
const mes = fimMes.getMonth();

export const dataNoMesAtual = `${formatarDataISO(new Date(ano, mes, 10))}T00:00:00Z`;
export const dataPrimeiroDiaMesAtual = `${formatarDataISO(new Date(ano, mes, 1))}T00:00:00Z`;
export const dataMesPassado = `${formatarDataISO(new Date(ano, mes - 1, 15))}T00:00:00Z`;
export const dataMesFuturo = `${formatarDataISO(new Date(ano, mes + 1, 5))}T00:00:00Z`;

export const mockTransacoes: Transacao[] = [
  {
    id: "tx-1",
    title: "Supermercado",
    amount: 250,
    categoryId: "cat-desp-1",
    category: mockCategorias[0],
    transactionDate: dataNoMesAtual,
    type: TransactionType.Despesa,
  },
  {
    id: "tx-2",
    title: "Salário Mensal",
    amount: 5000,
    categoryId: "cat-rec-1",
    category: mockCategorias[2],
    transactionDate: dataPrimeiroDiaMesAtual,
    recurrenceRuleId: "rec-salary-1",
    type: TransactionType.Renda,
  },
  {
    id: "tx-3",
    title: "Notebook (2/3)",
    amount: 800,
    categoryId: "cat-desp-2",
    category: mockCategorias[1],
    transactionDate: dataNoMesAtual,
    installments: 3,
    currentInstallment: 2,
    installmentPlanId: "plan-1",
    type: TransactionType.Despesa,
  },
];

export const mockComparativo: SaldoMes[] = [
  { month: dataMesPassado, income: 4500, expense: 2000 },
  { month: dataPrimeiroDiaMesAtual, income: 5000, expense: 1050 },
];

export const createMockToken = (
  suffix = "v1",
  expiresIn = 3600,
): LoginResponse["token"] => ({
  accessToken: `jwt-access-${suffix}`,
  refreshToken: `refresh-token-${suffix}`,
  expiresIn,
  userToken: {
    id: "user-1",
    name: "Jovanne",
    claims: [{ type: "FIN:TRN_LER", value: "true" }],
  },
});
