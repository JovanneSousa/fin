import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPenToSquare, faTrashCan } from "@fortawesome/free-solid-svg-icons";
import type { CardBrand, CreditCardItem } from "../../Store/reducers/cards";
import { usePrivacy } from "../../contexts/Privacy/usePrivacy";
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
  const [confirmArchiveId, setConfirmArchiveId] = useState<string | null>(null);

  return (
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

                {confirmArchiveId === card.id ? (
                  <>
                    <Shared.PrimaryActionButton
                      type="button"
                      onClick={async () => {
                        await onArchive(card.id);
                        setConfirmArchiveId(null);
                      }}
                    >
                      Confirmar
                    </Shared.PrimaryActionButton>
                    <Shared.SecondaryActionButton
                      type="button"
                      onClick={() => setConfirmArchiveId(null)}
                    >
                      Cancelar
                    </Shared.SecondaryActionButton>
                  </>
                ) : (
                  <Shared.GhostIconButton
                    type="button"
                    $danger
                    aria-label={`Arquivar cartão ${card.name}`}
                    title="Arquivar cartão"
                    onClick={() => setConfirmArchiveId(card.id)}
                  >
                    <FontAwesomeIcon icon={faTrashCan} aria-hidden="true" />
                  </Shared.GhostIconButton>
                )}
              </Shared.ActionsGroup>
            </C.CardFooter>
          </C.CardBox>
        );
      })}
    </C.CardsGrid>
  );
};

export default CreditCardGrid;
