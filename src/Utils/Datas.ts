export const formatarDataISO = (data: Date): string => {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
};

export const obterDataHojeLocal = (): string => formatarDataISO(new Date());

export const parseDataISO = (dataISO: string): Date => {
  const [ano, mes, dia] = dataISO.split("T")[0].split("-").map(Number);
  return new Date(ano, mes - 1, dia);
};

export const primeiroDiaMes = (data: Date = new Date()): Date =>
  new Date(data.getFullYear(), data.getMonth(), 1);

export const ultimoDiaMes = (data: Date = new Date()): Date =>
  new Date(data.getFullYear(), data.getMonth() + 1, 0);

export const ultimoDiaMesAtual = (): Date => ultimoDiaMes(new Date());

export const subtraiMeses = (data: Date, qtd: number): Date =>
  new Date(data.getFullYear(), data.getMonth() - (qtd - 1), 1);

export const extrairDataISO = (dataMovimentacao: string): string =>
  dataMovimentacao.split("T")[0];

export const toUtcNoonIso = (dateInput: string): string | undefined =>
  dateInput ? `${dateInput}T12:00:00Z` : undefined;

export const toDateInputValue = (iso?: string): string =>
  iso ? extrairDataISO(iso) : obterDataHojeLocal();

export const estaNoPeriodo = (
  dataMovimentacao: string,
  startDate: string | null,
  endDate: string | null,
): boolean => {
  if (!startDate || !endDate) return false;
  const dataISO = extrairDataISO(dataMovimentacao);
  return dataISO >= startDate && dataISO <= endDate;
};

export const afetaSaldoAtual = (dataMovimentacao: string): boolean => {
  const fimMesAtualISO = formatarDataISO(ultimoDiaMesAtual());
  return extrairDataISO(dataMovimentacao) <= fimMesAtualISO;
};

export const formataDataExtenso = (dataPuro: Date | string): string => {
  const data = typeof dataPuro === "string" ? parseDataISO(dataPuro) : dataPuro;

  const mes = data.toLocaleDateString("pt-BR", {
    month: "short",
  });
  const dia = data.getDate();
  return `${dia} de ${mes}`;
};

const SHORT_MONTHS = [
  "jan",
  "fev",
  "mar",
  "abr",
  "mai",
  "jun",
  "jul",
  "ago",
  "set",
  "out",
  "nov",
  "dez",
];

/** Converte "2026-01" em "jan-26" para exibição amigável em gráficos, tabelas e pills. */
export const formatCompetenceShort = (competence?: string | null): string => {
  if (!competence) return "";
  const match = /^(\d{4})-(\d{2})$/.exec(competence.trim());
  if (!match) return competence;
  const yearShort = match[1].slice(2);
  const monthIdx = Number(match[2]) - 1;
  if (monthIdx < 0 || monthIdx > 11) return competence;
  return `${SHORT_MONTHS[monthIdx]}-${yearShort}`;
};
