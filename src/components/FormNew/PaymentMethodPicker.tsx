import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCreditCard, faWallet } from "@fortawesome/free-solid-svg-icons";
import { StyledIconForm } from "../Formulario/styles";
import { fetchCards } from "../../Store/reducers/cards";
import { fetchWallets } from "../../Store/reducers/wallets";
import type { AppDispatch, RootReducer } from "../../Store";
import { MetaInfoBanner, SegmentedGroup, SegmentedOption } from "./styles";

export type PaymentMethod = "wallet" | "card";

interface PaymentMethodPickerProps {
  size: "small" | "default";
  paymentMethod: PaymentMethod;
  selectedCardId: string;
  selectedWalletId?: string;
  onMethodChange: (method: PaymentMethod) => void;
  onCardChange: (cardId: string) => void;
  onWalletChange?: (walletId: string) => void;
}

const PaymentMethodPicker = ({
  size,
  paymentMethod,
  selectedCardId,
  selectedWalletId = "",
  onMethodChange,
  onCardChange,
  onWalletChange,
}: PaymentMethodPickerProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const { items: cards, status: cardsStatus } = useSelector(
    (state: RootReducer) => state.cards,
  );
  const { items: wallets, status: walletsStatus } = useSelector(
    (state: RootReducer) => state.wallets,
  );

  useEffect(() => {
    if (cardsStatus === "idle") {
      dispatch(fetchCards());
    }
  }, [dispatch, cardsStatus]);

  useEffect(() => {
    if (walletsStatus === "idle") {
      dispatch(fetchWallets());
    }
  }, [dispatch, walletsStatus]);

  useEffect(() => {
    if (paymentMethod === "card" && !selectedCardId && cards.length > 0) {
      onCardChange(cards[0].id);
    }
  }, [paymentMethod, selectedCardId, cards, onCardChange]);

  useEffect(() => {
    if (
      paymentMethod === "wallet" &&
      !selectedWalletId &&
      wallets.length > 0 &&
      onWalletChange
    ) {
      const def = wallets.find((w) => w.isDefault) ?? wallets[0];
      onWalletChange(def.id);
    }
  }, [paymentMethod, selectedWalletId, wallets, onWalletChange]);

  return (
    <>
      <div className="input-wrapper">
        <label>Meio de pagamento</label>
        <SegmentedGroup role="radiogroup" aria-label="Meio de pagamento">
          <SegmentedOption
            type="button"
            role="radio"
            aria-checked={paymentMethod === "wallet"}
            $active={paymentMethod === "wallet"}
            onClick={() => onMethodChange("wallet")}
          >
            <FontAwesomeIcon icon={faWallet} aria-hidden="true" />
            Carteira
          </SegmentedOption>
          <SegmentedOption
            type="button"
            role="radio"
            aria-checked={paymentMethod === "card"}
            $active={paymentMethod === "card"}
            onClick={() => onMethodChange("card")}
          >
            <FontAwesomeIcon icon={faCreditCard} aria-hidden="true" />
            Cartão de Crédito
          </SegmentedOption>
        </SegmentedGroup>
      </div>

      {paymentMethod === "wallet" && wallets.length > 0 && onWalletChange && (
        <div className="input-wrapper has-icon">
          <label htmlFor="expense-wallet">Carteira</label>
          <select
            id="expense-wallet"
            value={selectedWalletId}
            onChange={(e) => onWalletChange(e.target.value)}
          >
            {wallets.map((wallet) => (
              <option key={wallet.id} value={wallet.id}>
                {wallet.nickname || wallet.name}
                {wallet.isDefault ? " (Padrão)" : ""}
              </option>
            ))}
          </select>
          <StyledIconForm size={size} icon={faWallet} />
        </div>
      )}

      {paymentMethod === "card" && (
        <div className={`input-wrapper ${cards.length > 0 ? "has-icon" : ""}`}>
          <label htmlFor="expense-card">Cartão</label>
          {cards.length > 0 ? (
            <>
              <select
                id="expense-card"
                value={selectedCardId}
                onChange={(e) => onCardChange(e.target.value)}
              >
                <option value="">Selecione um cartão</option>
                {cards.map((card) => (
                  <option key={card.id} value={card.id}>
                    {card.nickname || card.name}
                    {card.lastFourDigits ? ` •••• ${card.lastFourDigits}` : ""}
                  </option>
                ))}
              </select>
              <StyledIconForm size={size} icon={faCreditCard} />
            </>
          ) : (
            <MetaInfoBanner>
              Nenhum cartão ativo cadastrado. Crie um cartão na aba{" "}
              <strong>Cartões</strong>.
            </MetaInfoBanner>
          )}
        </div>
      )}
    </>
  );
};

export default PaymentMethodPicker;
