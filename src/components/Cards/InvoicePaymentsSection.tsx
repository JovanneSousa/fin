import { useState, type FormEvent } from "react";
import { useDispatch } from "react-redux";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheck,
  faCircleExclamation,
  faPen,
  faTrash,
} from "@fortawesome/free-solid-svg-icons";
import type { AppDispatch } from "../../Store";
import {
  cancelInvoicePayment,
  updateInvoicePayment,
} from "../../Store/reducers/cards";
import { usePrivacy } from "../../contexts/Privacy/usePrivacy";
import { useToast } from "../../contexts/Toast/useToast";
import { toLocalDateIgnoreTimezone } from "../../Utils";
import { toDateInputValue, toUtcNoonIso } from "../../Utils/Datas";
import Modal from "../ModalContainer";
import Button from "../Button";
import { DeleteSection } from "../Delete/styles";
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
  const [editError, setEditError] = useState<string | null>(null);
  const [paymentToCancel, setPaymentToCancel] =
    useState<InvoicePaymentRecord | null>(null);

  if (payments.length === 0) return null;

  const startEditPayment = (payment: InvoicePaymentRecord) => {
    setPaymentToCancel(null);
    setEditError(null);
    setEditingPaymentId(payment.id);
    setEditPayAmount(String(payment.amount));
    setEditPayDate(toDateInputValue(payment.paidAt));
  };

  const handleUpdatePayment = async (
    e: FormEvent,
    payment: InvoicePaymentRecord,
  ) => {
    e.preventDefault();
    setEditError(null);
    const parsed = Number(editPayAmount.replace(",", "."));
    const maxEditableAmount = remainingBalance + payment.amount;

    if (!Number.isFinite(parsed) || parsed <= 0) {
      setEditError("Informe um valor maior que zero.");
      return;
    }

    if (parsed > maxEditableAmount) {
      setEditError(
        `O valor não pode exceder ${formatMoney(maxEditableAmount)}.`,
      );
      return;
    }

    if (!editPayDate) {
      setEditError("Informe a data do pagamento.");
      return;
    }

    const result = await dispatch(
      updateInvoicePayment({
        invoiceId,
        paymentId: payment.id,
        amount: parsed,
        paymentDate: toUtcNoonIso(editPayDate),
      }),
    );

    if (updateInvoicePayment.fulfilled.match(result)) {
      setEditingPaymentId(null);
      setEditPayAmount("");
      setEditPayDate("");
      setEditError(null);
      showSuccess("Pagamento atualizado com sucesso.");
      onPaymentChanged();
    } else if (updateInvoicePayment.rejected.match(result)) {
      const msg = result.payload ?? "Erro ao atualizar pagamento.";
      setEditError(msg);
      showError(msg);
    }
  };

  const handleConfirmCancelPayment = async () => {
    if (!paymentToCancel) return;
    const result = await dispatch(
      cancelInvoicePayment({
        invoiceId,
        paymentId: paymentToCancel.id,
      }),
    );

    if (cancelInvoicePayment.fulfilled.match(result)) {
      if (editingPaymentId === paymentToCancel.id) {
        setEditingPaymentId(null);
      }
      setPaymentToCancel(null);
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

          return (
            <C.PaymentRow key={payment.id}>
              {isEditing ? (
                <C.InlineEditForm
                  onSubmit={(e) => void handleUpdatePayment(e, payment)}
                  noValidate
                >
                  <Shared.FieldGroup>
                    <Shared.FieldLabel htmlFor={`edit-pay-amount-${payment.id}`}>
                      Valor (R$)
                    </Shared.FieldLabel>
                    <Shared.TextInput
                      id={`edit-pay-amount-${payment.id}`}
                      type="text"
                      inputMode="decimal"
                      className="tabular-nums"
                      aria-invalid={Boolean(editError)}
                      disabled={actionLoading}
                      value={editPayAmount}
                      onChange={(e) => {
                        setEditPayAmount(e.target.value);
                        if (editError) setEditError(null);
                      }}
                    />
                  </Shared.FieldGroup>

                  <Shared.FieldGroup>
                    <Shared.FieldLabel htmlFor={`edit-pay-date-${payment.id}`}>
                      Data do pagamento
                    </Shared.FieldLabel>
                    <Shared.TextInput
                      id={`edit-pay-date-${payment.id}`}
                      type="date"
                      disabled={actionLoading}
                      value={editPayDate}
                      onChange={(e) => setEditPayDate(e.target.value)}
                    />
                  </Shared.FieldGroup>

                  {editError && (
                    <Shared.FormErrorBanner role="alert">
                      <FontAwesomeIcon
                        icon={faCircleExclamation}
                        aria-hidden="true"
                      />
                      <span>{editError}</span>
                    </Shared.FormErrorBanner>
                  )}

                  <C.PaymentActions>
                    <Shared.PrimaryActionButton
                      type="submit"
                      disabled={actionLoading}
                    >
                      <FontAwesomeIcon icon={faCheck} aria-hidden="true" />
                      Salvar pagamento
                    </Shared.PrimaryActionButton>
                    <Shared.SecondaryActionButton
                      type="button"
                      disabled={actionLoading}
                      onClick={() => {
                        setEditingPaymentId(null);
                        setEditError(null);
                      }}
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
                        setPaymentToCancel(payment);
                      }}
                    >
                      <FontAwesomeIcon icon={faTrash} aria-hidden="true" />
                      Cancelar pagamento
                    </Shared.SecondaryActionButton>
                  </C.PaymentActions>
                </>
              )}
            </C.PaymentRow>
          );
        })}
      </C.PaymentsList>

      <Modal
        isOpen={paymentToCancel !== null}
        onClose={() => !actionLoading && setPaymentToCancel(null)}
        title="Cancelar pagamento"
        maxWidth="420px"
      >
        <DeleteSection>
          {paymentToCancel && (
            <>
              <p className="title-delete">
                Deseja cancelar o pagamento de{" "}
                <strong>{formatMoney(paymentToCancel.amount)}</strong>?
              </p>
              <div className="button-container">
                <Button
                  type="button"
                  variant="secondary"
                  padding="small"
                  disabled={actionLoading}
                  onClick={() => setPaymentToCancel(null)}
                >
                  Manter
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  padding="small"
                  disabled={actionLoading}
                  onClick={() => void handleConfirmCancelPayment()}
                >
                  {actionLoading ? "Cancelando..." : "Confirmar cancelamento"}
                </Button>
              </div>
            </>
          )}
        </DeleteSection>
      </Modal>
    </C.PaymentsSection>
  );
};

export default InvoicePaymentsSection;
