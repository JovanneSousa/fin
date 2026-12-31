import Button from "../Button";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { receitaSchema } from "../../validations/receitaSchema";
import { despesaSchema } from "../../validations/despesaSchema";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import Formulario from "../Formulario";
import { faNewspaper } from "@fortawesome/free-regular-svg-icons";
import { StyledIconForm } from "../Formulario/styles";
import {
  faCalculator,
  faCreditCard,
  faTags,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import useTransactions from "../../Hooks/useTransactions";
import { TransactionType } from "../../Utils/Enums/Transacao";
import type {
  Transacao,
  UpdateTransactionRequest,
} from "../../Store/reducers/transactions";
import { fetchCards } from "../../Store/reducers/cards";
import { usePrivacy } from "../../contexts/Privacy/usePrivacy";
import { useToast } from "../../contexts/Toast/useToast";
import type { AppDispatch } from "../../Store";
import { InlineFieldRow, MetaInfoBanner } from "./styles";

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
  description: transaction.title,
  amount: transaction.amount,
  categoryId: transaction.categoryId,
  transactionDate: transaction.transactionDate.split("T")[0] ?? "",
  isRecurring: Boolean(
    transaction.recurrenceRuleId ||
      transaction.installmentPlanId ||
      (transaction.installments && transaction.installments > 1),
  ),
  parcelas: transaction.installments ?? undefined,
});

const EditTransaction = ({ onClose }: TransacaoDetailsProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const { formatMoney, hideValues } = usePrivacy();
  const { showSuccess, showError } = useToast();
  const {
    itemById,
    transacaoUpdate,
    categorias: { receita, despesa },
  } = useTransactions();
  const [isEditing, setIsEditing] = useState(false);
  const [status, setStatus] = useState<number>(1);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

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
    if (!selected?.id || selected.type === undefined) return;

    const payload: UpdateTransactionRequest = {
      id: selected.id,
      type: selected.type,
      title: data.description,
      amount: data.amount,
      categoryId: data.categoryId,
      transactionDate: data.transactionDate,
      walletId: selected.walletId ?? null,
    };

    setSubmitting(true);
    setSubmitError(null);
    try {
      await transacaoUpdate.atualizarTransacao(payload);
      if (selected?.invoiceId || selected?.creditCardId) {
        void dispatch(fetchCards());
      }
      reset(data);
      setIsEditing(false);
      showSuccess("Transação atualizada com sucesso.");
    } catch (err) {
      const msg =
        typeof err === "string"
          ? err
          : err instanceof Error
            ? err.message
            : "Erro ao atualizar transação.";
      setSubmitError(msg);
      showError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelEdit = () => {
    if (selected) {
      reset(mapTransactionToFormValues(selected));
      setStatus(selected.status ?? 1);
    }
    setIsEditing(false);
  };

  const isParcelado = watch("isRecurring");

  useEffect(() => {
    if (selected) {
      reset(mapTransactionToFormValues(selected));
      setStatus(selected.status ?? 1);
    }
  }, [selected, reset]);

  return (
    <>
      <Formulario
        size="small"
        onSubmit={handleSubmit(onSubmit)}
        className={isEditing ? "is-editing" : ""}
      >
        {selected?.creditCardName && (
          <MetaInfoBanner>
            <FontAwesomeIcon icon={faCreditCard} aria-hidden="true" />
            <span>
              Compra no cartão <strong>{selected.creditCardName}</strong>
            </span>
          </MetaInfoBanner>
        )}

        <div className="input-wrapper has-icon">
          <label htmlFor="edit-descript">Descrição</label>

          {isEditing ? (
            <input
              id="edit-descript"
              type="text"
              aria-invalid={Boolean(errors.description)}
              disabled={submitting}
              {...register("description")}
            />
          ) : (
            <div className="input-span">{selected?.title}</div>
          )}
          <StyledIconForm size="small" icon={faNewspaper} />
          <span>{errors.description?.message}</span>
        </div>
        <InlineFieldRow>
          <div className="input-wrapper has-icon">
            <label htmlFor="edit-value">Valor</label>
            {!isEditing && hideValues ? (
              <input
                id="edit-value"
                className="tabular-nums"
                type="text"
                value={formatMoney(selected?.amount ?? 0)}
                disabled
                readOnly
              />
            ) : (
              <input
                id="edit-value"
                className="tabular-nums"
                type="text"
                aria-invalid={Boolean(errors.amount)}
                {...register("amount")}
                disabled={!isEditing || submitting}
              />
            )}
            <StyledIconForm size="small" icon={faCalculator} />
            <span>{errors.amount?.message}</span>
          </div>
          <div className="input-wrapper has-icon">
            <label htmlFor="edit-cat-receita">Categoria</label>
            <select
              disabled={!isEditing || submitting}
              id="edit-cat-receita"
              aria-invalid={Boolean(errors.categoryId)}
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
        </InlineFieldRow>

        {!selected?.invoiceId ? (
          <InlineFieldRow>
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
            <div className="input-wrapper">
              <label htmlFor="edit-status">Status</label>
              <select
                id="edit-status"
                disabled={!isEditing}
                value={status}
                onChange={(e) => setStatus(Number(e.target.value))}
              >
                <option value={1}>Efetivada</option>
                <option value={0}>Pendente</option>
              </select>
            </div>
          </InlineFieldRow>
        ) : (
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
        )}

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
        {submitError && (
          <div className="input-wrapper" role="alert">
            <span>{submitError}</span>
          </div>
        )}
        <div className="button-container">
          <Button
            padding="small"
            variant="secondary"
            type="button"
            disabled={submitting}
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
              disabled={submitting || transacaoUpdate.status === "loading"}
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
