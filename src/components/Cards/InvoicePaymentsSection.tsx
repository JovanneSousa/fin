import { useState, type FormEvent } from "react";
import { useDispatch } from "react-redux";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faPen, faTrash } from "@fortawesome/free-solid-svg-icons";
import type { AppDispatch } from "../../Store";
import {
  cancelInvoicePayment,
  updateInvoicePayment,
} from "../../Store/reducers/cards";
import { usePrivacy } from "../../contexts/Privacy/usePrivacy";
import { useToast } from "../../contexts/Toast/useToast";
import { toLocalDateIgnoreTimezone } from "../../Utils";
import { toDateInputValue, toUtcNoonIso } from "../../Utils/Datas";
import * as Shared from "../Transacoes/Phase0Styles";
import * as C from "./styles";

export interface InvoicePaymentRecord {
  id: string;
  walletId: string;
  amount: number;
  paidAt: string;
}

interface InvoicePaymentsSectionProps {
  invoiceId: string;
  remainingBalance: number;
  payments: InvoicePaymentRecord[];
  actionLoading: boolean;
  onPaymentChanged: () => void;
}

const InvoicePaymentsSection = ({
  invoiceId,
  remainingBalance,
  payments,
  actionLoading,
  onPaymentChanged,
}: InvoicePaymentsSectionProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const { formatMoney } = usePrivacy();
  const { showSuccess, showError } = useToast();

  const [editingPaymentId, setEditingPaymentId] = useState<string | null>(null);
  const [editPayAmount, setEditPayAmount] = useState("");
  const [editPayDate, setEditPayDate] = useState("");
  const [confirmCancelPaymentId, setConfirmCancelPaymentId] = useState<string | null>(null);

  if (payments.length === 0) return null;

  const startEditPayment = (payment: InvoicePaymentRecord) => {
    setConfirmCancelPaymentId(null);
    setEditingPaymentId(payment.id);
    setEditPayAmount(String(payment.amount));
    setEditPayDate(toDateInputValue(payment.paidAt));
  };

  const handleUpdatePayment = async (e: FormEvent, paymentId: string) => {
    e.preventDefault();
    const parsed = Number(editPayAmount.replace(",", "."));
    if (!parsed || parsed <= 0 || !editPayDate) return;

    const result = await dispatch(
      updateInvoicePayment({
        invoiceId,
        paymentId,
        amount: parsed,
        paymentDate: toUtcNoonIso(editPayDate),
      }),
    );

    if (updateInvoicePayment.fulfilled.match(result)) {
      setEditingPaymentId(null);
      setEditPayAmount("");
      setEditPayDate("");
      showSuccess("Pagamento atualizado com sucesso.");
      onPaymentChanged();
    } else if (updateInvoicePayment.rejected.match(result)) {
      showError(result.payload ?? "Erro ao atualizar pagamento.");
    }
  };

  const handleCancelPayment = async (paymentId: string) => {
    const result = await dispatch(
      cancelInvoicePayment({
        invoiceId,
        paymentId,
      }),
    );

    if (cancelInvoicePayment.fulfilled.match(result)) {
      setConfirmCancelPaymentId(null);
      if (editingPaymentId === paymentId) {
        setEditingPaymentId(null);
      }
      showSuccess("Pagamento cancelado com sucesso.");
      onPaymentChanged();
    } else if (cancelInvoicePayment.rejected.match(result)) {
      showError(result.payload ?? "Erro ao cancelar pagamento.");
    }
  };

  return (
    <C.PaymentsSection aria-label="Pagamentos registrados da fatura">
      <C.PaymentsHeading>Pagamentos registrados</C.PaymentsHeading>
      <C.PaymentsList>
        {payments.map((payment) => {
          const isEditing = editingPaymentId === payment.id;
          const isConfirmingCancel = confirmCancelPaymentId === payment.id;
          const maxEditableAmount = remainingBalance + payment.amount;

          return (
            <C.PaymentRow key={payment.id}>
              {isEditing ? (
                <C.InlineEditForm onSubmit={(e) => handleUpdatePayment(e, payment.id)}>
                  <Shared.FieldGroup>
                    <Shared.FieldLabel htmlFor={`edit-pay-amount-${payment.id}`}>
                      Valor (R$)
                    </Shared.FieldLabel>
                    <Shared.TextInput
                      id={`edit-pay-amount-${payment.id}`}
                      type="number"
                      step="0.01"
                      min="0.01"
                      max={maxEditableAmount}
                      value={editPayAmount}
                      onChange={(e) => setEditPayAmount(e.target.value)}
                      required
                    />
                  </Shared.FieldGroup>

                  <Shared.FieldGroup>
                    <Shared.FieldLabel htmlFor={`edit-pay-date-${payment.id}`}>
                      Data do pagamento
                    </Shared.FieldLabel>
                    <Shared.TextInput
                      id={`edit-pay-date-${payment.id}`}
                      type="date"
                      value={editPayDate}
                      onChange={(e) => setEditPayDate(e.target.value)}
                      required
                    />
                  </Shared.FieldGroup>

                  <C.PaymentActions>
                    <Shared.PrimaryActionButton type="submit" disabled={actionLoading}>
                      <FontAwesomeIcon icon={faCheck} aria-hidden="true" />
                      Salvar pagamento
                    </Shared.PrimaryActionButton>
                    <Shared.SecondaryActionButton
                      type="button"
                      disabled={actionLoading}
                      onClick={() => setEditingPaymentId(null)}
                    >
                      Cancelar edição
                    </Shared.SecondaryActionButton>
                  </C.PaymentActions>
                </C.InlineEditForm>
              ) : (
                <>
                  <C.PaymentMeta>
                    <Shared.MoneyValue $tone="income">
                      {formatMoney(payment.amount)}
                    </Shared.MoneyValue>
                    <Shared.ItemSub>
                      Pago em {toLocalDateIgnoreTimezone(payment.paidAt)}
                    </Shared.ItemSub>
                  </C.PaymentMeta>

                  <C.PaymentActions>
                    {isConfirmingCancel ? (
                      <>
                        <Shared.PrimaryActionButton
                          type="button"
                          disabled={actionLoading}
                          onClick={() => void handleCancelPayment(payment.id)}
                        >
                          Confirmar cancelamento
                        </Shared.PrimaryActionButton>
                        <Shared.SecondaryActionButton
                          type="button"
                          disabled={actionLoading}
                          onClick={() => setConfirmCancelPaymentId(null)}
                        >
                          Manter
                        </Shared.SecondaryActionButton>
                      </>
                    ) : (
                      <>
                        <Shared.SecondaryActionButton
                          type="button"
                          disabled={actionLoading}
                          onClick={() => startEditPayment(payment)}
                        >
                          <FontAwesomeIcon icon={faPen} aria-hidden="true" />
                          Editar pagamento
                        </Shared.SecondaryActionButton>
                        <Shared.SecondaryActionButton
                          type="button"
                          disabled={actionLoading}
                          onClick={() => {
                            setEditingPaymentId(null);
                            setConfirmCancelPaymentId(payment.id);
                          }}
                        >
                          <FontAwesomeIcon icon={faTrash} aria-hidden="true" />
                          Cancelar pagamento
                        </Shared.SecondaryActionButton>
                      </>
                    )}
                  </C.PaymentActions>
                </>
              )}
            </C.PaymentRow>
          );
        })}
      </C.PaymentsList>
    </C.PaymentsSection>
  );
};

export default InvoicePaymentsSection;
