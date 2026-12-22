import { useState, type BaseSyntheticEvent } from "react";
import { useDispatch } from "react-redux";
import Modal from "../ModalContainer";
import Formulario from "../Formulario";
import { NewSection } from "../FormNew/styles";
import Button from "../Button";
import { obterDataHojeLocal } from "../../Utils/Datas";
import { usePrivacy } from "../../contexts/Privacy/usePrivacy";
import { createRefund, type Transacao } from "../../Store/reducers/transactions";
import { fetchCards } from "../../Store/reducers/cards";
import type { AppDispatch } from "../../Store";

interface RefundTransactionModalProps {
  target: Transacao | null;
  onClose: () => void;
}

const RefundTransactionModal = ({
  target,
  onClose,
}: RefundTransactionModalProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const { formatMoney } = usePrivacy();

  const [amount, setAmount] = useState(() => (target ? String(target.valor) : ""));
  const [date, setDate] = useState(obterDataHojeLocal());
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e?: BaseSyntheticEvent) => {
    e?.preventDefault();
    if (!target?.id) return;

    const numericAmount = Number(amount.replace(",", "."));
    if (!numericAmount || numericAmount <= 0) {
      setError("Informe um valor de estorno válido.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const res = await dispatch(
        createRefund({
          relatedTransactionId: target.id,
          amount: numericAmount,
          refundDate: date,
          description: description.trim() || undefined,
        }),
      );
      if (createRefund.fulfilled.match(res)) {
        if (target.invoiceId || target.creditCardId) {
          void dispatch(fetchCards());
        }
        onClose();
      } else {
        setError(res.payload ?? "Erro ao registrar estorno.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={Boolean(target)}
      onClose={onClose}
      title="Registrar estorno"
      maxWidth="440px"
    >
      {target && (
        <NewSection>
          <div className="padding">
            <Formulario size="small" onSubmit={handleSubmit}>
              <div className="input-wrapper">
                <label htmlFor="refund-amount">
                  Valor do estorno (máx. {formatMoney(target.valor)})
                </label>
                <input
                  id="refund-amount"
                  type="text"
                  className="tabular-nums"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </div>
              <div className="input-wrapper">
                <label htmlFor="refund-date">Data do estorno</label>
                <input
                  id="refund-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>
              <div className="input-wrapper">
                <label htmlFor="refund-desc">Descrição (opcional)</label>
                <input
                  id="refund-desc"
                  type="text"
                  placeholder={`Estorno: ${target.titulo}`}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
              {error && (
                <div className="input-wrapper">
                  <span>{error}</span>
                </div>
              )}
              <div className="button-wrapper">
                <Button
                  type="button"
                  variant="secondary"
                  padding="small"
                  onClick={onClose}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  padding="small"
                  disabled={submitting}
                >
                  {submitting ? "Estornando..." : "Confirmar estorno"}
                </Button>
              </div>
            </Formulario>
          </div>
        </NewSection>
      )}
    </Modal>
  );
};

export default RefundTransactionModal;
