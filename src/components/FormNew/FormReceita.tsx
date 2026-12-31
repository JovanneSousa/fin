import { useState } from "react";
import { useDispatch } from "react-redux";
import Button from "../Button";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { receitaSchema } from "../../validations/receitaSchema";
import { obterDataHojeLocal } from "../../Utils/Datas";
import Formulario from "../Formulario";
import type { ChildrenFormProps } from ".";
import { StyledIconForm } from "../Formulario/styles";
import { faCalculator, faTags, faWallet } from "@fortawesome/free-solid-svg-icons";
import { faNewspaper } from "@fortawesome/free-regular-svg-icons";
import useTransactions from "../../Hooks/useTransactions";
import { TransactionType } from "../../Utils/Enums/Transacao";
import {
  fetchBalanceSummary,
  fetchSaldoTotal,
  fetchTransactionsPeriod,
  type CreateTransactionRequest,
} from "../../Store/reducers/transactions";
import {
  createRecurrence,
  fetchSubscriptionsSummary,
} from "../../Store/reducers/recurrences";
import type { AppDispatch } from "../../Store";
import useWallets from "../../Hooks/useWallets";
import { useToast } from "../../contexts/Toast/useToast";
import { InlineFieldRow, SegmentedGroup, SegmentedOption } from "./styles";

type ReceitaFormData = {
  description: string;
  amount: number;
  categoryId: string;
  transactionDate: string;
  isRecurring: boolean;
  type?: number;
};

const FormReceita = ({ size }: ChildrenFormProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const {
    categorias: { receita },
    transacaoCreate: { criaTransacao },
    itemsPeriodo: { startDate, endDate },
  } = useTransactions();

  const { wallets, defaultWalletId, refreshWallets } = useWallets();
  const { showSuccess, showError } = useToast();

  const [isRecurringMode, setIsRecurringMode] = useState(false);
  const [status, setStatus] = useState<number>(1);
  const [selectedWalletId, setSelectedWalletId] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const effectiveWalletId = selectedWalletId || defaultWalletId;

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<ReceitaFormData>({
    resolver: yupResolver(receitaSchema),
    defaultValues: {
      transactionDate: obterDataHojeLocal(),
      isRecurring: false,
    },
  });

  const onSubmit = async (data: ReceitaFormData) => {
    setSubmitting(true);
    setSubmitError(null);
    try {
      if (isRecurringMode) {
        const billingDay = Number(data.transactionDate.split("-")[2]) || 1;
        const res = await dispatch(
          createRecurrence({
            type: TransactionType.Renda,
            title: data.description,
            amount: data.amount,
            frequency: 0,
            dayRule: 0,
            billingDay,
            autoSettle: status === 1,
            categoryId: data.categoryId,
            walletId: effectiveWalletId || null,
            creditCardId: null,
            startDate: data.transactionDate,
          }),
        );

        if (!createRecurrence.fulfilled.match(res)) {
          throw new Error(res.payload ?? "Erro ao registrar receita recorrente.");
        }

        void dispatch(fetchSubscriptionsSummary());
        if (startDate && endDate) {
          void dispatch(
            fetchTransactionsPeriod({ startDate, endDate, silent: true }),
          );
        }
        void dispatch(fetchSaldoTotal());
        void dispatch(fetchBalanceSummary());
      } else {
        const payload: CreateTransactionRequest = {
          type: TransactionType.Renda,
          description: data.description,
          amount: data.amount,
          categoryId: data.categoryId,
          transactionDate: data.transactionDate,
          walletId: effectiveWalletId || undefined,
          status,
        };
        await criaTransacao(payload);
      }

      void refreshWallets();
      showSuccess("Receita registrada com sucesso.");
      reset({
        description: "",
        amount: "" as unknown as number,
        categoryId: "",
        transactionDate: obterDataHojeLocal(),
        isRecurring: false,
      });
      setIsRecurringMode(false);
      setValue("transactionDate", obterDataHojeLocal());
    } catch (err) {
      const msg =
        typeof err === "string"
          ? err
          : err instanceof Error
            ? err.message
            : "Erro ao registrar receita.";
      setSubmitError(msg);
      showError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Formulario size="small" onSubmit={handleSubmit(onSubmit)}>
      {wallets.length > 0 && (
        <div className="input-wrapper has-icon">
          <label htmlFor="receita-wallet">Carteira</label>
          <select
            id="receita-wallet"
            value={effectiveWalletId}
            onChange={(e) => setSelectedWalletId(e.target.value)}
          >
            {wallets.map((w) => (
              <option key={w.id} value={w.id}>
                {w.nickname || w.name}
                {w.isDefault ? " (Padrão)" : ""}
              </option>
            ))}
          </select>
          <StyledIconForm size={size} icon={faWallet} />
        </div>
      )}
      <div className="input-wrapper has-icon">
        <label htmlFor="descript">Descrição</label>
        <input
          id="descript"
          type="text"
          aria-invalid={Boolean(errors.description)}
          disabled={submitting}
          {...register("description")}
        />
        <StyledIconForm size={size} icon={faNewspaper} />
        <span>{errors.description?.message}</span>
      </div>
      <InlineFieldRow>
        <div className="input-wrapper has-icon">
          <label htmlFor="value">Valor</label>
          <input
            id="value"
            className="tabular-nums"
            type="text"
            aria-invalid={Boolean(errors.amount)}
            disabled={submitting}
            {...register("amount")}
          />
          <StyledIconForm size={size} icon={faCalculator} />
          <span>{errors.amount?.message}</span>
        </div>
        <div className="input-wrapper has-icon">
          <label htmlFor="cat-receita">Categoria</label>
          <select
            id="cat-receita"
            aria-invalid={Boolean(errors.categoryId)}
            disabled={submitting}
            {...register("categoryId")}
          >
            <option value="">Selecione uma categoria</option>
            {receita.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
          <StyledIconForm size={size} icon={faTags} />
          <span>{errors.categoryId?.message}</span>
        </div>
      </InlineFieldRow>
      <InlineFieldRow>
        <div className="input-wrapper">
          <label htmlFor="transactionDate">Data</label>
          <input
            id="transactionDate"
            type="date"
            {...register("transactionDate")}
          />
          <span>{errors.transactionDate?.message}</span>
        </div>
        <div className="input-wrapper">
          <label htmlFor="receita-status">Status</label>
          <select
            id="receita-status"
            value={status}
            onChange={(e) => setStatus(Number(e.target.value))}
          >
            <option value={1}>Efetivada</option>
            <option value={0}>Pendente</option>
          </select>
        </div>
      </InlineFieldRow>
      <div className="input-wrapper">
        <label>Forma de lançamento</label>
        <SegmentedGroup role="radiogroup" aria-label="Forma de lançamento">
          <SegmentedOption
            type="button"
            role="radio"
            aria-checked={!isRecurringMode}
            $active={!isRecurringMode}
            onClick={() => {
              setIsRecurringMode(false);
              setValue("isRecurring", false);
            }}
          >
            Única
          </SegmentedOption>
          <SegmentedOption
            type="button"
            role="radio"
            aria-checked={isRecurringMode}
            $active={isRecurringMode}
            onClick={() => {
              setIsRecurringMode(true);
              setValue("isRecurring", true);
            }}
          >
            Recorrente
          </SegmentedOption>
        </SegmentedGroup>
      </div>
      {submitError && (
        <div className="input-wrapper" role="alert">
          <span>{submitError}</span>
        </div>
      )}
      <Button
        padding="small"
        variant="primary"
        type="submit"
        disabled={submitting}
      >
        {submitting ? "Salvando..." : "Adicionar Transação"}
      </Button>
    </Formulario>
  );
};

export default FormReceita;
