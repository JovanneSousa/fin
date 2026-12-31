import { useState } from "react";
import { useDispatch } from "react-redux";
import type { DespesaFormData } from "../validations/despesaSchema";
import { TransactionType } from "../Utils/Enums/Transacao";
import {
  fetchBalanceSummary,
  fetchSaldoTotal,
  fetchTransactionsPeriod,
  type CreateTransactionRequest,
} from "../Store/reducers/transactions";
import { createInstallmentPlan } from "../Store/reducers/installments";
import {
  createRecurrence,
  fetchSubscriptionsSummary,
  type RecurrenceFrequency,
} from "../Store/reducers/recurrences";
import {
  fetchCards,
  fetchCardTimeline,
  fetchInvoiceByCompetence,
} from "../Store/reducers/cards";
import { fetchWallets } from "../Store/reducers/wallets";
import { useToast } from "../contexts/Toast/useToast";
import type { AppDispatch, RootReducer } from "../Store";
import { useSelector } from "react-redux";
import type { PaymentMethod } from "../components/FormNew/PaymentMethodPicker";

export type ExpenseMode = "single" | "installment" | "recurring";

interface UseExpenseSubmitParams {
  criaTransacao: (payload: CreateTransactionRequest) => Promise<void>;
  startDate: string | null;
  endDate: string | null;
  onSuccess: () => void;
}

export const useExpenseSubmit = ({
  criaTransacao,
  startDate,
  endDate,
  onSuccess,
}: UseExpenseSubmitParams) => {
  const dispatch = useDispatch<AppDispatch>();
  const selectedInvoice = useSelector(
    (state: RootReducer) => state.cards.selectedInvoice,
  );
  const { showSuccess, showError } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshAfterMutation = (creditCardId?: string) => {
    if (startDate && endDate) {
      void dispatch(
        fetchTransactionsPeriod({ startDate, endDate, silent: true }),
      );
    }
    void dispatch(fetchSaldoTotal());
    void dispatch(fetchBalanceSummary());
    void dispatch(fetchWallets());
    if (creditCardId) {
      void dispatch(fetchCards()).then((action) => {
        void dispatch(fetchCardTimeline(creditCardId));
        const competence =
          selectedInvoice?.creditCardId === creditCardId
            ? selectedInvoice.competence
            : fetchCards.fulfilled.match(action)
              ? action.payload.find((c) => c.id === creditCardId)
                  ?.currentInvoiceCompetence
              : undefined;
        if (competence) {
          void dispatch(
            fetchInvoiceByCompetence({ cardId: creditCardId, competence }),
          );
        }
      });
    }
  };

  const submitExpense = async (params: {
    data: DespesaFormData;
    paymentMethod: PaymentMethod;
    selectedCardId: string;
    selectedWalletId?: string;
    expenseMode: ExpenseMode;
    status: number;
    frequency: RecurrenceFrequency;
    billingDay: string;
  }) => {
    const {
      data,
      paymentMethod,
      selectedCardId,
      selectedWalletId,
      expenseMode,
      status,
      frequency,
      billingDay,
    } = params;

    setError(null);

    if (paymentMethod === "card" && !selectedCardId) {
      setError("Selecione um cartão de crédito ativo.");
      return;
    }

    const creditCardId = paymentMethod === "card" ? selectedCardId : undefined;
    const walletId =
      paymentMethod === "wallet" && selectedWalletId
        ? selectedWalletId
        : undefined;

    if (expenseMode === "installment") {
      const totalInstallments = Number(data.parcelas);
      if (!totalInstallments || totalInstallments < 2) {
        setError("Informe pelo menos 2 parcelas.");
        return;
      }

      setSubmitting(true);
      try {
        const res = await dispatch(
          createInstallmentPlan({
            description: data.description,
            totalAmount: data.amount,
            totalInstallments,
            categoryId: data.categoryId,
            startDate: data.transactionDate,
            walletId: walletId ?? null,
            creditCardId: creditCardId ?? null,
            firstInstallmentStatus: creditCardId ? 1 : status,
          }),
        );

        if (createInstallmentPlan.fulfilled.match(res)) {
          refreshAfterMutation(creditCardId);
          showSuccess("Parcelamento registrado com sucesso.");
          onSuccess();
        } else {
          const msg = res.payload ?? "Erro ao criar parcelamento.";
          setError(msg);
          showError(msg);
        }
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (expenseMode === "recurring") {
      setSubmitting(true);
      try {
        const res = await dispatch(
          createRecurrence({
            type: TransactionType.Despesa,
            title: data.description,
            amount: data.amount,
            frequency,
            dayRule: 0,
            billingDay: Number(billingDay) || 10,
            autoSettle: Boolean(creditCardId) || status === 1,
            categoryId: data.categoryId,
            walletId: walletId ?? null,
            creditCardId: creditCardId ?? null,
            startDate: data.transactionDate,
          }),
        );

        if (createRecurrence.fulfilled.match(res)) {
          void dispatch(fetchSubscriptionsSummary());
          refreshAfterMutation(creditCardId);
          showSuccess("Recorrência criada com sucesso.");
          onSuccess();
        } else {
          const msg = res.payload ?? "Erro ao criar recorrência.";
          setError(msg);
          showError(msg);
        }
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const payload: CreateTransactionRequest = {
      type: TransactionType.Despesa,
      description: data.description,
      amount: data.amount,
      categoryId: data.categoryId,
      transactionDate: data.transactionDate,
      walletId,
      creditCardId,
      status: creditCardId ? 1 : status,
    };

    setSubmitting(true);
    try {
      await criaTransacao(payload);
      refreshAfterMutation(creditCardId);
      showSuccess("Despesa registrada com sucesso.");
      onSuccess();
    } catch (err) {
      const msg =
        typeof err === "string"
          ? err
          : err instanceof Error
            ? err.message
            : "Erro ao registrar despesa.";
      setError(msg);
      showError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return { submitExpense, submitting, error, clearError: () => setError(null) };
};
