import { afterEach, describe, expect, it, vi } from "vitest";
import {
  afetaSaldoAtual,
  estaNoPeriodo,
  extrairDataISO,
  formataDataExtenso,
  formatarDataISO,
  obterDataHojeLocal,
  parseDataISO,
  primeiroDiaMes,
  subtraiMeses,
  ultimoDiaMes,
  ultimoDiaMesAtual,
} from "../../src/Utils/Datas";
import { criarFiltro } from "../../src/Utils/transactionFilter";
import { normalizaTexto } from "../../src/Utils/text";
import {
  formatCurrency,
  hexToRgb,
  limitarTexto,
  toLocalDateIgnoreTimezone,
} from "../../src/Utils";

describe("Utilitários de Datas e Fuso Horário (Domínio 1)", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("formatarDataISO e criarFiltro geram YYYY-MM-DD local sem transbordar às 23:59:59.999", () => {
    const inicio = new Date(2026, 11, 1, 0, 0, 0, 0);
    const fim = new Date(2026, 11, 31, 23, 59, 59, 999);

    expect(formatarDataISO(inicio)).toBe("2026-12-01");
    expect(formatarDataISO(fim)).toBe("2026-12-31");
    expect(criarFiltro(inicio, fim)).toEqual({
      startDate: "2026-12-01",
      endDate: "2026-12-31",
    });
  });

  it("primeiroDiaMes e ultimoDiaMes respeitam meses de 28, 29 (bissexto), 30 e 31 dias", () => {
    expect(formatarDataISO(primeiroDiaMes(new Date(2026, 1, 15)))).toBe("2026-02-01");
    expect(formatarDataISO(ultimoDiaMes(new Date(2026, 1, 15)))).toBe("2026-02-28");
    expect(formatarDataISO(ultimoDiaMes(new Date(2024, 1, 15)))).toBe("2024-02-29");
    expect(formatarDataISO(ultimoDiaMes(new Date(2026, 3, 10)))).toBe("2026-04-30");
    expect(formatarDataISO(ultimoDiaMes(new Date(2026, 11, 10)))).toBe("2026-12-31");
  });

  it("obterDataHojeLocal retorna a data local mesmo após 21h/23h e atualiza na virada da meia-noite", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 10, 23, 45, 0));
    expect(obterDataHojeLocal()).toBe("2026-12-10");

    vi.setSystemTime(new Date(2026, 11, 11, 0, 5, 0));
    expect(obterDataHojeLocal()).toBe("2026-12-11");
  });

  it("parseDataISO e formataDataExtenso preservam dia 01T00:00:00Z sem recuar para o mês anterior", () => {
    const parsed = parseDataISO("2026-12-01T00:00:00Z");
    expect(parsed.getFullYear()).toBe(2026);
    expect(parsed.getMonth()).toBe(11);
    expect(parsed.getDate()).toBe(1);

    expect(formataDataExtenso("2026-12-01T00:00:00Z")).toMatch(/^1 de dez\.?$/i);
    expect(formataDataExtenso(new Date(2026, 11, 31, 23, 30, 0))).toMatch(
      /^31 de dez\.?$/i,
    );
  });

  it("subtraiMeses calcula corretamente janelas de 1, 3, 6 e 12 meses incluindo virada de ano", () => {
    const fimDez = ultimoDiaMes(new Date(2026, 11, 10));
    expect(formatarDataISO(subtraiMeses(fimDez, 1))).toBe("2026-12-01");
    expect(formatarDataISO(subtraiMeses(fimDez, 3))).toBe("2026-10-01");
    expect(formatarDataISO(subtraiMeses(fimDez, 6))).toBe("2026-07-01");
    expect(formatarDataISO(subtraiMeses(fimDez, 12))).toBe("2026-01-01");

    const fimFev = ultimoDiaMes(new Date(2026, 1, 10));
    expect(formatarDataISO(subtraiMeses(fimFev, 3))).toBe("2025-12-01");
  });

  it("estaNoPeriodo e afetaSaldoAtual validam fronteiras de período e corte do saldo atual", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 10, 14, 0, 0));

    expect(extrairDataISO("2026-12-01T00:00:00Z")).toBe("2026-12-01");
    expect(estaNoPeriodo("2026-12-01T00:00:00Z", "2026-12-01", "2026-12-31")).toBe(true);
    expect(estaNoPeriodo("2026-12-31T00:00:00Z", "2026-12-01", "2026-12-31")).toBe(true);
    expect(estaNoPeriodo("2027-01-01T00:00:00Z", "2026-12-01", "2026-12-31")).toBe(false);
    expect(estaNoPeriodo("2026-12-10T00:00:00Z", null, "2026-12-31")).toBe(false);

    expect(formatarDataISO(ultimoDiaMesAtual())).toBe("2026-12-31");
    expect(afetaSaldoAtual("2026-11-15T00:00:00Z")).toBe(true);
    expect(afetaSaldoAtual("2026-12-31T00:00:00Z")).toBe(true);
    expect(afetaSaldoAtual("2027-01-01T00:00:00Z")).toBe(false);
  });
});

describe("Utilitários de Texto e Formatação", () => {
  it("normalizaTexto remove acentos, converte vírgula e ignora caixa", () => {
    expect(normalizaTexto("Alimentação Básica")).toBe("alimentacao basica");
    expect(normalizaTexto("150,50")).toBe("150.50");
    expect(normalizaTexto("   ")).toBe("");
    expect(normalizaTexto(undefined)).toBe("");
  });

  it("formatCurrency, toLocalDateIgnoreTimezone, limitarTexto e hexToRgb funcionam conforme esperado", () => {
    expect(formatCurrency(1234.5)).toContain("1.234,50");
    expect(toLocalDateIgnoreTimezone("2026-12-01T00:00:00Z")).toBe("01/12/2026");
    expect(limitarTexto("Descrição muito longa para caber", 10)).toBe("Descrição ...");
    expect(limitarTexto("Curta", 10)).toBe("Curta");
    expect(hexToRgb("#2ecc71")).toBe("46, 204, 113");
  });
});
