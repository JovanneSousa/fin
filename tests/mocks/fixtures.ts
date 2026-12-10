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
    icone: mockIcones[1],
    corId: "cor-2",
    cor: mockCores[1],
    isDefault: true,
  },
  {
    id: "cat-desp-2",
    name: "Transporte",
    type: TransactionType.Despesa,
    iconId: "ico-1",
    icone: mockIcones[0],
    corId: "cor-3",
    cor: mockCores[2],
    isDefault: false,
  },
  {
    id: "cat-rec-1",
    name: "Salário",
    type: TransactionType.Renda,
    iconId: "ico-3",
    icone: mockIcones[2],
    corId: "cor-1",
    cor: mockCores[0],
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
    titulo: "Supermercado",
    valor: 250,
    categoriaId: "cat-desp-1",
    categoria: mockCategorias[0],
    dataMovimentacao: dataNoMesAtual,
    isRecurring: false,
    type: TransactionType.Despesa,
  },
  {
    id: "tx-2",
    titulo: "Salário Mensal",
    valor: 5000,
    categoriaId: "cat-rec-1",
    categoria: mockCategorias[2],
    dataMovimentacao: dataPrimeiroDiaMesAtual,
    isRecurring: true,
    type: TransactionType.Renda,
  },
  {
    id: "tx-3",
    titulo: "Notebook (2/3)",
    valor: 800,
    categoriaId: "cat-desp-2",
    categoria: mockCategorias[1],
    dataMovimentacao: dataNoMesAtual,
    isRecurring: false,
    parcelas: 3,
    parcelaAtual: 2,
    type: TransactionType.Despesa,
  },
];

export const mockComparativo: SaldoMes[] = [
  { mes: dataMesPassado, receita: 4500, despesa: 2000 },
  { mes: dataPrimeiroDiaMesAtual, receita: 5000, despesa: 1050 },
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
