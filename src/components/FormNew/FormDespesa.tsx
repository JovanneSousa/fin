import { useState } from "react";
import Button from "../Button";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  despesaSchema,
  type DespesaFormData,
} from "../../validations/despesaSchema";
import { obterDataHojeLocal } from "../../Utils/Datas";
import Formulario from "../Formulario";
import { faCalculator, faTags } from "@fortawesome/free-solid-svg-icons";
import { StyledIconForm } from "../Formulario/styles";
import type { ChildrenFormProps } from ".";
import { faNewspaper } from "@fortawesome/free-regular-svg-icons";
import useTransactions from "../../Hooks/useTransactions";
import type { RecurrenceFrequency } from "../../Store/reducers/recurrences";
import {
  useExpenseSubmit,
  type ExpenseMode,
} from "../../Hooks/useExpenseSubmit";
import PaymentMethodPicker, {
  type PaymentMethod,
} from "./PaymentMethodPicker";
import { InlineFieldRow, SegmentedGroup, SegmentedOption } from "./styles";

const FormDespesa = ({ size }: ChildrenFormProps) => {
  const {
    categorias: { despesa },
    transacaoCreate: { criaTransacao },
    itemsPeriodo: { startDate, endDate },
  } = useTransactions();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("wallet");
  const [selectedCardId, setSelectedCardId] = useState("");
  const [selectedWalletId, setSelectedWalletId] = useState("");
  const [expenseMode, setExpenseMode] = useState<ExpenseMode>("single");
  const [status, setStatus] = useState<number>(1);
  const [frequency, setFrequency] = useState<RecurrenceFrequency>(2);
  const [billingDay, setBillingDay] = useState("10");

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm({
    resolver: yupResolver(despesaSchema),
    defaultValues: {
      transactionDate: obterDataHojeLocal(),
      isRecurring: false,
    },
  });

  const resetFormState = () => {
    reset({
      description: "",
      amount: "" as unknown as number,
      categoryId: "",
      parcelas: "" as unknown as number,
      transactionDate: obterDataHojeLocal(),
      isRecurring: false,
    });
    setExpenseMode("single");
  };

  const { submitExpense, submitting, error, clearError } = useExpenseSubmit({
    criaTransacao,
    startDate,
    endDate,
    onSuccess: resetFormState,
  });

  const handleModeChange = (mode: ExpenseMode) => {
    setExpenseMode(mode);
    clearError();
    setValue("isRecurring", mode === "installment");
  };

  const onSubmit = (data: DespesaFormData) =>
    submitExpense({
      data,
      paymentMethod,
      selectedCardId,
      selectedWalletId,
      expenseMode,
      status,
      frequency,
      billingDay,
    });

  const showWalletStatus =
    paymentMethod === "wallet" && expenseMode !== "recurring";

  return (
    <Formulario size="small" onSubmit={handleSubmit(onSubmit)}>
      <PaymentMethodPicker
        size={size}
        paymentMethod={paymentMethod}
        selectedCardId={selectedCardId}
        selectedWalletId={selectedWalletId}
        onMethodChange={(method) => {
          setPaymentMethod(method);
          clearError();
        }}
        onCardChange={setSelectedCardId}
        onWalletChange={setSelectedWalletId}
      />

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
          <label htmlFor="cat-despesa">Categoria</label>
          <select
            id="cat-despesa"
            aria-invalid={Boolean(errors.categoryId)}
            disabled={submitting}
            {...register("categoryId")}
          >
            <option value="">Selecione uma categoria</option>
            {despesa.map((des) => (
              <option key={des.id} value={des.id}>
                {des.name}
              </option>
            ))}
          </select>
          <StyledIconForm size={size} icon={faTags} />
          <span>{errors.categoryId?.message}</span>
        </div>
      </InlineFieldRow>

      {showWalletStatus ? (
        <InlineFieldRow>
          <div className="input-wrapper">
            <label htmlFor="date">Data</label>
            <input id="date" type="date" {...register("transactionDate")} />
            <span>{errors.transactionDate?.message}</span>
          </div>

          <div className="input-wrapper">
            <label htmlFor="expense-status">Status</label>
            <select
              id="expense-status"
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
          <label htmlFor="date">Data</label>
          <input id="date" type="date" {...register("transactionDate")} />
          <span>{errors.transactionDate?.message}</span>
        </div>
      )}

      <div className="input-wrapper">
        <label>Forma de lançamento</label>
        <SegmentedGroup role="radiogroup" aria-label="Forma de lançamento">
          <SegmentedOption
            type="button"
            role="radio"
            aria-checked={expenseMode === "single"}
            $active={expenseMode === "single"}
            onClick={() => handleModeChange("single")}
          >
            À vista
          </SegmentedOption>
          <SegmentedOption
            type="button"
            role="radio"
            aria-checked={expenseMode === "installment"}
            $active={expenseMode === "installment"}
            onClick={() => handleModeChange("installment")}
          >
            Parcelado
          </SegmentedOption>
          <SegmentedOption
            type="button"
            role="radio"
            aria-checked={expenseMode === "recurring"}
            $active={expenseMode === "recurring"}
            onClick={() => handleModeChange("recurring")}
          >
            Recorrente
          </SegmentedOption>
        </SegmentedGroup>
      </div>

      {expenseMode === "installment" && (
        <div className="input-wrapper">
          <label htmlFor="parc">Quantidade de parcelas</label>
          <input
            type="text"
            inputMode="numeric"
            id="parc"
            aria-invalid={Boolean(errors.parcelas)}
            disabled={submitting}
            {...register("parcelas")}
          />
          <span>{errors.parcelas?.message}</span>
        </div>
      )}

      {expenseMode === "recurring" && (
        <InlineFieldRow>
          <div className="input-wrapper">
            <label htmlFor="exp-rec-freq">Frequência</label>
            <select
              id="exp-rec-freq"
              value={frequency}
              onChange={(e) =>
                setFrequency(Number(e.target.value) as RecurrenceFrequency)
              }
            >
              <option value={0}>Semanal</option>
              <option value={1}>Quinzenal</option>
              <option value={2}>Mensal</option>
              <option value={3}>Trimestral</option>
              <option value={4}>Semestral</option>
              <option value={5}>Anual</option>
            </select>
          </div>
          <div className="input-wrapper">
            <label htmlFor="exp-rec-day">Dia da cobrança</label>
            <input
              id="exp-rec-day"
              type="number"
              min={1}
              max={31}
              value={billingDay}
              onChange={(e) => setBillingDay(e.target.value)}
            />
          </div>
        </InlineFieldRow>
      )}

      {error && (
        <div className="input-wrapper">
          <span>{error}</span>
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

export default FormDespesa;
