import type { TransactionFilter } from "../Store/reducers/transactions";
import { formatarDataISO } from "./Datas";

export const criarFiltro = (
  inicio: Date,
  fim: Date,
): TransactionFilter => ({
  startDate: formatarDataISO(inicio),
  endDate: formatarDataISO(fim),
});
