import { useState, type FormEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner, faXmark } from "@fortawesome/free-solid-svg-icons";
import type {
  CardBrand,
  CreateCreditCardPayload,
  CreditCardItem,
} from "../../Store/reducers/cards";
import * as Shared from "../Transacoes/Phase0Styles";

interface CardFormPanelProps {
  editingCard: CreditCardItem | null;
  submitting: boolean;
  error: string | null;
  onSubmit: (payload: CreateCreditCardPayload) => Promise<void>;
  onClose: () => void;
}

const CardFormPanel = ({
  editingCard,
  submitting,
  error,
  onSubmit,
  onClose,
}: CardFormPanelProps) => {
  const [name, setName] = useState(editingCard?.name ?? "");
  const [nickname, setNickname] = useState(editingCard?.nickname ?? "");
  const [brand, setBrand] = useState<CardBrand>(editingCard?.brand ?? 1);
  const [lastFourDigits, setLastFourDigits] = useState(
    editingCard?.lastFourDigits ?? "",
  );
  const [creditLimit, setCreditLimit] = useState(
    editingCard ? String(editingCard.creditLimit) : "",
  );
  const [closingDay, setClosingDay] = useState(
    String(editingCard?.closingDay ?? 10),
  );
  const [dueDay, setDueDay] = useState(String(editingCard?.dueDay ?? 17));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const numericLimit = Number(creditLimit.replace(",", "."));
    if (!name.trim() || !numericLimit || numericLimit <= 0) return;

    await onSubmit({
      name: name.trim(),
      nickname: nickname.trim() || undefined,
      brand,
      lastFourDigits: lastFourDigits.trim() || undefined,
      creditLimit: numericLimit,
      closingDay: Number(closingDay) || 10,
      dueDay: Number(dueDay) || 17,
    });
  };

  return (
    <Shared.PanelSurface>
      <Shared.FormPanel onSubmit={handleSubmit}>
        <Shared.FormHeader>
          <Shared.FormHeading>
            {editingCard ? "Editar cartão de crédito" : "Novo cartão de crédito"}
          </Shared.FormHeading>
          <Shared.GhostIconButton
            type="button"
            aria-label="Fechar formulário"
            title="Fechar formulário"
            onClick={onClose}
          >
            <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
          </Shared.GhostIconButton>
        </Shared.FormHeader>

        <Shared.FormFieldsGrid>
          <Shared.FieldGroup>
            <Shared.FieldLabel htmlFor="card-name">Nome do cartão</Shared.FieldLabel>
            <Shared.TextInput
              id="card-name"
              type="text"
              placeholder="Ex.: Nubank Ultravioleta"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </Shared.FieldGroup>

          <Shared.FieldGroup>
            <Shared.FieldLabel htmlFor="card-nick">Apelido (opcional)</Shared.FieldLabel>
            <Shared.TextInput
              id="card-nick"
              type="text"
              placeholder="Ex.: Cartão Roxo"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
            />
          </Shared.FieldGroup>

          <Shared.FieldGroup>
            <Shared.FieldLabel htmlFor="card-brand">Bandeira</Shared.FieldLabel>
            <Shared.SelectInput
              id="card-brand"
              value={brand}
              onChange={(e) => setBrand(Number(e.target.value) as CardBrand)}
            >
              <option value={0}>Visa</option>
              <option value={1}>Mastercard</option>
              <option value={2}>Elo</option>
              <option value={3}>Amex</option>
              <option value={4}>Hipercard</option>
              <option value={5}>Outra</option>
            </Shared.SelectInput>
          </Shared.FieldGroup>

          <Shared.FieldGroup>
            <Shared.FieldLabel htmlFor="card-digits">Últimos 4 dígitos</Shared.FieldLabel>
            <Shared.TextInput
              id="card-digits"
              type="text"
              maxLength={4}
              placeholder="1234"
              value={lastFourDigits}
              onChange={(e) => setLastFourDigits(e.target.value.replace(/\D/g, ""))}
            />
          </Shared.FieldGroup>

          <Shared.FieldGroup>
            <Shared.FieldLabel htmlFor="card-limit">Limite total (R$)</Shared.FieldLabel>
            <Shared.TextInput
              id="card-limit"
              type="number"
              step="0.01"
              min="1"
              placeholder="5000.00"
              value={creditLimit}
              onChange={(e) => setCreditLimit(e.target.value)}
              required
            />
          </Shared.FieldGroup>

          <Shared.FieldGroup>
            <Shared.FieldLabel htmlFor="card-closing">Dia de fechamento</Shared.FieldLabel>
            <Shared.TextInput
              id="card-closing"
              type="number"
              min={1}
              max={31}
              value={closingDay}
              onChange={(e) => setClosingDay(e.target.value)}
              required
            />
          </Shared.FieldGroup>

          <Shared.FieldGroup>
            <Shared.FieldLabel htmlFor="card-due">Dia de vencimento</Shared.FieldLabel>
            <Shared.TextInput
              id="card-due"
              type="number"
              min={1}
              max={31}
              value={dueDay}
              onChange={(e) => setDueDay(e.target.value)}
              required
            />
          </Shared.FieldGroup>
        </Shared.FormFieldsGrid>

        {error && (
          <Shared.StateBox role="alert">{error}</Shared.StateBox>
        )}

        <Shared.FormFooter>
          <Shared.SecondaryActionButton type="button" disabled={submitting} onClick={onClose}>
            Cancelar
          </Shared.SecondaryActionButton>
          <Shared.PrimaryActionButton type="submit" disabled={submitting}>
            {submitting && <FontAwesomeIcon icon={faSpinner} spin aria-hidden="true" />}
            {submitting ? "Salvando..." : editingCard ? "Salvar alterações" : "Cadastrar cartão"}
          </Shared.PrimaryActionButton>
        </Shared.FormFooter>
      </Shared.FormPanel>
    </Shared.PanelSurface>
  );
};

export default CardFormPanel;
