import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCreditCard,
  faPenToSquare,
  faSpinner,
  faTrashCan,
} from "@fortawesome/free-solid-svg-icons";
import type { CardBrand, CreditCardItem } from "../../Store/reducers/cards";
import { usePrivacy } from "../../contexts/Privacy/usePrivacy";
import Modal from "../ModalContainer";
import Button from "../Button";
import * as Shared from "../Transacoes/Phase0Styles";
import * as C from "./styles";

const brandLabels: Record<CardBrand, string> = {
  0: "Visa",
  1: "Mastercard",
  2: "Elo",
  3: "Amex",
  4: "Hipercard",
  5: "Outra",
};

interface CreditCardGridProps {
  cards: CreditCardItem[];
  activeCardId?: string;
  onSelect: (cardId: string) => void;
  onEdit: (card: CreditCardItem) => void;
  onArchive: (cardId: string) => Promise<void>;
}

const CreditCardGrid = ({
  cards,
  activeCardId,
  onSelect,
  onEdit,
  onArchive,
}: CreditCardGridProps) => {
  const { formatMoney } = usePrivacy();
  const [cardToArchive, setCardToArchive] = useState<CreditCardItem | null>(
    null,
  );
  const [archiving, setArchiving] = useState(false);

  const selectedCard =
    cards.find((c) => c.id === activeCardId) ?? cards[0] ?? null;

  const handleConfirmArchive = async () => {
    if (!cardToArchive) return;
    setArchiving(true);
    try {
      await onArchive(cardToArchive.id);
      setCardToArchive(null);
    } finally {
      setArchiving(false);
    }
  };

  if (!selectedCard) return null;

  const usagePercent =
    selectedCard.creditLimit > 0
      ? (selectedCard.committedLimit / selectedCard.creditLimit) * 100
      : 0;

  return (
    <>
      {cards.length > 1 && (
        <C.CardSelectorBar role="tablist" aria-label="Selecionar cartão">
          {cards.map((card) => {
            const isSelected = card.id === selectedCard.id;
            return (
              <C.CardSelectorPill
                key={card.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                $active={isSelected}
                onClick={() => onSelect(card.id)}
              >
                <FontAwesomeIcon icon={faCreditCard} aria-hidden="true" />
                <span>{card.nickname || card.name}</span>
                {card.lastFourDigits && (
                  <span className="pill-meta">•••• {card.lastFourDigits}</span>
                )}
              </C.CardSelectorPill>
            );
          })}
        </C.CardSelectorBar>
      )}

      <C.CardBox $selected>
        <C.CardHeader>
          <div>
            <C.CardName>{selectedCard.nickname || selectedCard.name}</C.CardName>
            <C.CardSubtitle>
              {brandLabels[selectedCard.brand]}
              {selectedCard.lastFourDigits
                ? ` •••• ${selectedCard.lastFourDigits}`
                : ""}{" "}
              · Fecha dia {selectedCard.closingDay} · Vence dia{" "}
              {selectedCard.dueDay}
            </C.CardSubtitle>
          </div>
          <Shared.ActionsGroup>
            <C.BestDayBadge title="Melhor dia de compra">
              Melhor dia: {selectedCard.bestPurchaseDay}
            </C.BestDayBadge>
            <Shared.GhostIconButton
              type="button"
              aria-label={`Editar cartão ${selectedCard.name}`}
              title="Editar cartão"
              onClick={() => onEdit(selectedCard)}
            >
              <FontAwesomeIcon icon={faPenToSquare} aria-hidden="true" />
            </Shared.GhostIconButton>
            <Shared.GhostIconButton
              type="button"
              $danger
              aria-label={`Arquivar cartão ${selectedCard.name}`}
              title="Arquivar cartão"
              onClick={() => setCardToArchive(selectedCard)}
            >
              <FontAwesomeIcon icon={faTrashCan} aria-hidden="true" />
            </Shared.GhostIconButton>
          </Shared.ActionsGroup>
        </C.CardHeader>

        <C.LimitBarTrack
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(Math.min(100, usagePercent))}
          aria-label={`Limite usado do cartao ${selectedCard.name}`}
        >
          <C.LimitBarFill $percent={usagePercent} />
        </C.LimitBarTrack>

        <C.LimitMetrics>
          <C.MetricBlock>
            <C.MetricLabel>Disponível</C.MetricLabel>
            <C.MetricValue $tone="income">
              {formatMoney(selectedCard.availableLimit)}
            </C.MetricValue>
          </C.MetricBlock>
          <C.MetricBlock>
            <C.MetricLabel>
              Comprometido ({Math.round(Math.min(100, usagePercent))}%)
            </C.MetricLabel>
            <C.MetricValue $tone="expense">
              {formatMoney(selectedCard.committedLimit)}
            </C.MetricValue>
          </C.MetricBlock>
        </C.LimitMetrics>
      </C.CardBox>

      <Modal
        isOpen={cardToArchive !== null}
        onClose={() => !archiving && setCardToArchive(null)}
        title="Arquivar cartão"
        maxWidth="420px"
      >
        <C.ArchiveModalBody>
          <p>
            Deseja arquivar o cartão{" "}
            <strong>{cardToArchive?.nickname || cardToArchive?.name}</strong>?
            Ele deixará de aparecer para novos lançamentos, mas o histórico de
            faturas será mantido.
          </p>
          <div className="modal-actions">
            <Button
              type="button"
              variant="secondary"
              padding="small"
              disabled={archiving}
              onClick={() => setCardToArchive(null)}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="danger"
              padding="small"
              disabled={archiving}
              onClick={handleConfirmArchive}
            >
              {archiving ? (
                <>
                  <FontAwesomeIcon icon={faSpinner} spin aria-hidden="true" />{" "}
                  Arquivando...
                </>
              ) : (
                "Arquivar"
              )}
            </Button>
          </div>
        </C.ArchiveModalBody>
      </Modal>
    </>
  );
};

export default CreditCardGrid;
