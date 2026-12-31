import * as yup from "yup";
import { TransactionType } from "../Utils/Enums/Transacao";

export const categoriaSchema = yup.object({
  name: yup
    .string()
    .required("O campo Nome da Categoria é obrigatório")
    .min(3, "O nome da categoria deve ter no mínimo 3 caracteres")
    .max(50, "O nome da categoria deve ter no máximo 50 caracteres"),

  type: yup
    .number()
    .required("O campo Tipo é obrigatório")
    .oneOf(
      [TransactionType.Renda, TransactionType.Despesa],
      "Tipo inválido: use 0 para Receita ou 1 para Despesa",
    ),

  colorId: yup.string().required("O campo de cor da categoria é obrigatório"),
  iconId: yup.string().required("O campo de ícone da categoria é obrigatório"),
  allocationBucket: yup
    .number()
    .nullable()
    .optional()
    .transform((value, originalValue) =>
      originalValue === "" || originalValue === null || originalValue === undefined
        ? null
        : Number(value),
    ),
});

export type CategoriaFormData = yup.InferType<typeof categoriaSchema> & {
  clearAllocationBucket?: boolean;
};
