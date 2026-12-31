import { describe, expect, it } from "vitest";
import { receitaSchema } from "../../src/validations/receitaSchema";
import { despesaSchema } from "../../src/validations/despesaSchema";
import { categoriaSchema } from "../../src/validations/categoriaSchema";
import { registerSchema } from "../../src/validations/registerSchema";
import { authSchema } from "../../src/validations/baseAuthSchema";
import { TransactionType } from "../../src/Utils/Enums/Transacao";

describe("Schemas de Validação Yup (Regras de Negócio)", () => {
  it("receitaSchema converte vírgula decimal e valida campos obrigatórios", async () => {
    const parsed = await receitaSchema.validate({
      description: "Salário",
      amount: "5250,75",
      categoryId: "cat-rec-1",
      transactionDate: "2026-12-10",
      isRecurring: true,
    });

    expect(parsed.amount).toBe(5250.75);
    await expect(
      receitaSchema.validate({
        description: "Ab",
        amount: -10,
        categoryId: "",
        transactionDate: "10/12/2026",
        isRecurring: false,
      }),
    ).rejects.toThrow();
  });

  it("despesaSchema exige parcelas >= 2 somente quando isRecurring é true", async () => {
    const unica = await despesaSchema.validate({
      description: "Almoço",
      amount: "45,90",
      categoryId: "cat-desp-1",
      transactionDate: "2026-12-10",
      isRecurring: false,
      parcelas: "",
    });
    expect(unica.parcelas).toBeUndefined();

    const parcelada = await despesaSchema.validate({
      description: "Notebook",
      amount: 3000,
      categoryId: "cat-desp-1",
      transactionDate: "2026-12-10",
      isRecurring: true,
      parcelas: 10,
    });
    expect(parcelada.parcelas).toBe(10);

    await expect(
      despesaSchema.validate({
        description: "Notebook",
        amount: 3000,
        categoryId: "cat-desp-1",
        transactionDate: "2026-12-10",
        isRecurring: true,
        parcelas: 1,
      }),
    ).rejects.toThrow("O número de parcelas deve ser no mínimo dois");
  });

  it("categoriaSchema valida TransactionType.Renda (0) e Despesa (1) com mensagem correta", async () => {
    await expect(
      categoriaSchema.isValid({
        name: "Salário",
        type: TransactionType.Renda,
        iconId: "ico-1",
        colorId: "cor-1",
      }),
    ).resolves.toBe(true);

    await expect(
      categoriaSchema.isValid({
        name: "Alimentação",
        type: TransactionType.Despesa,
        iconId: "ico-1",
        colorId: "cor-1",
      }),
    ).resolves.toBe(true);

    await expect(
      categoriaSchema.validate({
        name: "Inválida",
        type: 99,
        iconId: "ico-1",
        colorId: "cor-1",
      }),
    ).rejects.toThrow("0 para Receita ou 1 para Despesa");
  });

  it("authSchema e registerSchema validam email, complexidade de senha e confirmação", async () => {
    await expect(authSchema.isValid({ email: "user@fin.test" })).resolves.toBe(true);
    await expect(authSchema.isValid({ email: "invalido" })).resolves.toBe(false);

    await expect(
      registerSchema.isValid({
        nome: "Jovanne",
        email: "user@fin.test",
        password: "Password@1",
        confirmPassword: "Password@1",
      }),
    ).resolves.toBe(true);

    await expect(
      registerSchema.validate({
        nome: "Jovanne",
        email: "user@fin.test",
        password: "Password@1",
        confirmPassword: "Outra@1",
      }),
    ).rejects.toThrow("As senhas não conferem");
  });
});
