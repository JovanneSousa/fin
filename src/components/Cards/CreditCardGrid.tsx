import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPenToSquare, faTrashCan } from "@fortawesome/free-solid-svg-icons";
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
  const [cardToArchive, setCardToArchive] = useState<CreditCardItem | null>(null);
  const [archiving, setArchiving] = useState(false);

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

  return (
    <>
    <C.CardsGrid>
      {cards.map((card) => {
        const usagePercent =
          card.creditLimit > 0 ? (card.committedLimit / card.creditLimit) * 100 : 0;
        const isSelected = activeCardId === card.id;

        return (
          <C.CardBox key={card.id} $selected={isSelected}>
            <C.CardHeader>
              <div>
                <C.CardName>{card.nickname || card.name}</C.CardName>
                <C.CardSubtitle>
                  {brandLabels[card.brand]}
                  {card.lastFourDigits ? ` •••• ${card.lastFourDigits}` : ""}
                </C.CardSubtitle>
                <C.CardSubtitle>
                  Fecha dia {card.closingDay} · Vence dia {card.dueDay}
                </C.CardSubtitle>
              </div>
              <C.BestDayBadge title="Melhor dia de compra">
                Melhor dia: {card.bestPurchaseDay}
              </C.BestDayBadge>
            </C.CardHeader>

            <C.LimitBarTrack
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(Math.min(100, usagePercent))}
              aria-label={`Limite usado do cartao ${card.name}`}
            >
              <C.LimitBarFill $percent={usagePercent} />
            </C.LimitBarTrack>
            <C.MetricLabel>
              {Math.round(Math.min(100, usagePercent))}% do limite usado
            </C.MetricLabel>

            <C.LimitMetrics>
              <C.MetricBlock>
                <C.MetricLabel>Disponível</C.MetricLabel>
                <C.MetricValue $tone="income">
                  {formatMoney(card.availableLimit)}
                </C.MetricValue>
              </C.MetricBlock>
              <C.MetricBlock>
                <C.MetricLabel>Comprometido</C.MetricLabel>
                <C.MetricValue $tone="expense">
                  {formatMoney(card.committedLimit)}
                </C.MetricValue>
              </C.MetricBlock>
            </C.LimitMetrics>

            <C.CardFooter>
              <Shared.SecondaryActionButton
                type="button"
                onClick={() => onSelect(card.id)}
              >
                {isSelected ? "Fatura selecionada" : "Ver fatura"}
              </Shared.SecondaryActionButton>

              <Shared.ActionsGroup>
                <Shared.GhostIconButton
                  type="button"
                  aria-label={`Editar cartão ${card.name}`}
                  title="Editar cartão"
                  onClick={() => onEdit(card)}
                >
                  <FontAwesomeIcon icon={faPenToSquare} aria-hidden="true" />
                </Shared.GhostIconButton>

                <Shared.GhostIconButton
                  type="button"
                  $danger
                  aria-label={`Arquivar cartão ${card.name}`}
                  title="Arquivar cartão"
                  onClick={() => setCardToArchive(card)}
                >
                  <FontAwesomeIcon icon={faTrashCan} aria-hidden="true" />
                </Shared.GhostIconButton>
              </Shared.ActionsGroup>
            </C.CardFooter>
          </C.CardBox>
        );
      })}
    </C.CardsGrid>

    <Modal
      isOpen={cardToArchive !== null}
      onClose={() => !archiving && setCardToArchive(null)}
      title="Arquivar cartão"
      maxWidth="420px"
    >
      <C.ArchiveModalBody>
        <p>
          Deseja arquivar o cartão{" "}
          <strong>{cardToArchive?.nickname || cardToArchive?.name}</strong>? Ele
          deixará de aparecer para novos lançamentos, mas o histórico de faturas
          será mantido.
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
            {archiving ? "Arquivando..." : "Arquivar"}
          </Button>
        </div>
      </C.ArchiveModalBody>
    </Modal>
    </>
  );
};

export default CreditCardGrid;
