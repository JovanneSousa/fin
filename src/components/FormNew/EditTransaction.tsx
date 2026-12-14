import Button from "../Button";
import { useEffect, useState } from "react";
import { receitaSchema } from "../../validations/receitaSchema";
import { despesaSchema } from "../../validations/despesaSchema";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import Formulario from "../Formulario";
import { faNewspaper } from "@fortawesome/free-regular-svg-icons";
import { StyledIconForm } from "../Formulario/styles";
import { faCalculator, faTags } from "@fortawesome/free-solid-svg-icons";
import useTransactions from "../../Hooks/useTransactions";
import { TransactionType } from "../../Utils/Enums/Transacao";
import type { Transacao } from "../../Store/reducers/transactions";

interface TransacaoDetailsProps {
  onClose: () => void;
}

type EditFormTransacao = {
  description: string;
  amount: number;
  categoryId: string;
  transactionDate: string;
  isRecurring: boolean;
  parcelas?: number;
};

const mapTransactionToFormValues = (
  transaction: Transacao,
): EditFormTransacao => ({
  description: transaction.titulo,
  amount: transaction.valor,
  categoryId: transaction.categoriaId,
  transactionDate: transaction.dataMovimentacao.split("T")[0] ?? "",
  isRecurring: transaction.isRecurring,
  parcelas: transaction.parcelas ?? undefined,
});

const EditTransaction = ({ onClose }: TransacaoDetailsProps) => {
  const {
    itemById,
    transacaoUpdate,
    categorias: { receita, despesa },
  } = useTransactions();
  const [isEditing, setIsEditing] = useState(false);

  const selected = itemById.item;

  const schema =
    selected?.type === TransactionType.Renda ? receitaSchema : despesaSchema;

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<EditFormTransacao>({
    resolver: yupResolver(schema),
  });

  const onSubmit = async (data: EditFormTransacao) => {
    const payload: Transacao = {
      id: selected?.id,
      type: selected?.type,
      titulo: data.description,
      valor: data.amount,
      categoriaId: data.categoryId,
      dataMovimentacao: data.transactionDate,
      isRecurring: data.isRecurring,
      parcelas: data.isRecurring ? data.parcelas : undefined,
    };

    try {
      await transacaoUpdate.atualizarTransacao(payload);
      reset(data);
      setIsEditing(false);
    } catch {
      // Erro já tratado pelo reducer em transacaoUpdate.error
    }
  };

  const handleCancelEdit = () => {
    if (selected) {
      reset(mapTransactionToFormValues(selected));
    }
    setIsEditing(false);
  };

  const isParcelado = watch("isRecurring");

  useEffect(() => {
    if (selected) {
      reset(mapTransactionToFormValues(selected));
    }
  }, [selected, reset]);

  return (
    <>
      <Formulario
        size="small"
        onSubmit={handleSubmit(onSubmit)}
        className={isEditing ? "is-editing" : ""}
      >
        <div className="input-wrapper">
          <label htmlFor="edit-descript">Descrição</label>

          {isEditing ? (
            <input id="edit-descript" type="text" {...register("description")} />
          ) : (
            <div className="input-span">{selected?.titulo}</div>
          )}
          <StyledIconForm size="small" icon={faNewspaper} />
          <span>{errors.description?.message}</span>
        </div>
        <div className="input-wrapper">
          <label htmlFor="edit-value">Valor</label>
          <input
            id="edit-value"
            className="tabular-nums"
            type="text"
            {...register("amount")}
            disabled={!isEditing}
          />
          <StyledIconForm size="small" icon={faCalculator} />
          <span>{errors.amount?.message}</span>
        </div>
        <div className="input-wrapper">
          <label htmlFor="edit-cat-receita">Categoria</label>
          <select
            disabled={!isEditing}
            id="edit-cat-receita"
            {...register("categoryId")}
          >
            {selected?.type === 0
              ? receita.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))
              : despesa.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
          </select>
          <StyledIconForm size="small" icon={faTags} />
          <span>{errors.categoryId?.message}</span>
        </div>
        <div className="input-wrapper">
          <label htmlFor="edit-transactionDate">Data</label>
          <input
            disabled={!isEditing}
            id="edit-transactionDate"
            type="date"
            {...register("transactionDate")}
          />
          <span>{errors.transactionDate?.message}</span>
        </div>

        {selected?.type === 0 ? (
          <div className="input-check">
            <input
              disabled={!isEditing}
              id="edit-recurrency"
              type="checkbox"
              {...register("isRecurring")}
            />
            <label htmlFor="edit-recurrency">Receita Recorrente</label>
            <span>{errors.isRecurring?.message}</span>
          </div>
        ) : (
          <div className={`container-check ${isParcelado ? "open" : ""}`}>
            <div className="input-check">
              <input
                id="edit-recurrency"
                type="checkbox"
                {...register("isRecurring")}
                disabled={!isEditing}
              />
              <label htmlFor="edit-recurrency">Despesa Parcelada</label>
              <span>{errors.isRecurring?.message}</span>
            </div>
            {isParcelado && (
              <div className={`parcelas ${isParcelado ? "open" : ""}`}>
                <label htmlFor="edit-parc">Quantidade de parcelas</label>
                <input
                  type="number"
                  id="edit-parc"
                  {...register("parcelas")}
                  disabled={!isEditing}
                />
                <span>{errors.parcelas?.message}</span>
              </div>
            )}
          </div>
        )}
        <div className="button-container">
          <Button
            padding="small"
            variant="secondary"
            type="button"
            onClick={isEditing ? handleCancelEdit : onClose}
          >
            {isEditing ? "Cancelar" : "Voltar"}
          </Button>
          {isEditing ? (
            <Button
              key="btn-save"
              padding="small"
              variant="primary"
              type="submit"
              disabled={transacaoUpdate.status === "loading"}
            >
              Salvar
            </Button>
          ) : (
            <Button
              key="btn-edit"
              padding="small"
              variant="primary"
              type="button"
              onClick={(e) => {
                e.preventDefault();
                setIsEditing(true);
              }}
            >
              Editar
            </Button>
          )}
        </div>
      </Formulario>
    </>
  );
};

export default EditTransaction;
