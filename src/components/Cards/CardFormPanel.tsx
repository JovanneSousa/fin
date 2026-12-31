import { useState, type FormEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleExclamation,
  faSpinner,
} from "@fortawesome/free-solid-svg-icons";
import type {
  CardBrand,
  CreateCreditCardPayload,
  CreditCardItem,
} from "../../Store/reducers/cards";
import LoadingLocker from "../Planning/LoadingLocker";
import * as Shared from "../Transacoes/Phase0Styles";
import * as C from "./styles";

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
  const [localError, setLocalError] = useState<string | null>(null);
  const [invalidFields, setInvalidFields] = useState<{
    name?: boolean;
    limit?: boolean;
    closing?: boolean;
    due?: boolean;
  }>({});

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    const nextInvalid: typeof invalidFields = {};

    const numericLimit = Number(creditLimit.replace(",", "."));
    const parsedClosing = Number(closingDay);
    const parsedDue = Number(dueDay);

    if (name.trim().length < 2) nextInvalid.name = true;
    if (!Number.isFinite(numericLimit) || numericLimit <= 0)
      nextInvalid.limit = true;
    if (!Number.isInteger(parsedClosing) || parsedClosing < 1 || parsedClosing > 31)
      nextInvalid.closing = true;
    if (!Number.isInteger(parsedDue) || parsedDue < 1 || parsedDue > 31)
      nextInvalid.due = true;

    setInvalidFields(nextInvalid);

    if (nextInvalid.name) {
      setLocalError("Informe o nome do cartão (mínimo 2 caracteres).");
      return;
    }
    if (nextInvalid.limit) {
      setLocalError("Informe um limite total maior que zero.");
      return;
    }
    if (nextInvalid.closing || nextInvalid.due) {
      setLocalError("Os dias de fechamento e vencimento devem estar entre 1 e 31.");
      return;
    }

    await onSubmit({
      name: name.trim(),
      nickname: nickname.trim() || undefined,
      brand,
      lastFourDigits: lastFourDigits.trim() || undefined,
      creditLimit: numericLimit,
      closingDay: parsedClosing,
      dueDay: parsedDue,
    });
  };

  const displayError = localError ?? error;

  return (
    <C.CardModalForm
      onSubmit={handleSubmit}
      noValidate
      aria-busy={submitting}
    >
      <LoadingLocker
        visible={submitting}
        label={editingCard ? "Atualizando cartão..." : "Cadastrando cartão..."}
      />

      <Shared.FormFieldsGrid>
        <Shared.FieldGroup>
          <Shared.FieldLabel htmlFor="card-name">
            Nome do cartão
          </Shared.FieldLabel>
          <Shared.TextInput
            id="card-name"
            type="text"
            aria-invalid={Boolean(invalidFields.name)}
            disabled={submitting}
            placeholder="Ex.: Nubank Ultravioleta"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (invalidFields.name)
                setInvalidFields((p) => ({ ...p, name: false }));
            }}
          />
        </Shared.FieldGroup>

        <Shared.FieldGroup>
          <Shared.FieldLabel htmlFor="card-nick">
            Apelido (opcional)
          </Shared.FieldLabel>
          <Shared.TextInput
            id="card-nick"
            type="text"
            disabled={submitting}
            placeholder="Ex.: Cartão Roxo"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
          />
        </Shared.FieldGroup>

        <Shared.FieldGroup>
          <Shared.FieldLabel htmlFor="card-brand">Bandeira</Shared.FieldLabel>
          <Shared.SelectInput
            id="card-brand"
            disabled={submitting}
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
          <Shared.FieldLabel htmlFor="card-digits">
            Últimos 4 dígitos
          </Shared.FieldLabel>
          <Shared.TextInput
            id="card-digits"
            type="text"
            maxLength={4}
            disabled={submitting}
            placeholder="1234"
            value={lastFourDigits}
            onChange={(e) =>
              setLastFourDigits(e.target.value.replace(/\D/g, ""))
            }
          />
        </Shared.FieldGroup>

        <Shared.FieldGroup>
          <Shared.FieldLabel htmlFor="card-limit">
            Limite total (R$)
          </Shared.FieldLabel>
          <Shared.TextInput
            id="card-limit"
            type="text"
            inputMode="decimal"
            className="tabular-nums"
            aria-invalid={Boolean(invalidFields.limit)}
            disabled={submitting}
            placeholder="5000,00"
            value={creditLimit}
            onChange={(e) => {
              setCreditLimit(e.target.value);
              if (invalidFields.limit)
                setInvalidFields((p) => ({ ...p, limit: false }));
            }}
          />
        </Shared.FieldGroup>

        <Shared.FieldGroup>
          <Shared.FieldLabel htmlFor="card-closing">
            Dia de fechamento
          </Shared.FieldLabel>
          <Shared.TextInput
            id="card-closing"
            type="text"
            inputMode="numeric"
            aria-invalid={Boolean(invalidFields.closing)}
            disabled={submitting}
            value={closingDay}
            onChange={(e) => {
              setClosingDay(e.target.value);
              if (invalidFields.closing)
                setInvalidFields((p) => ({ ...p, closing: false }));
            }}
          />
        </Shared.FieldGroup>

        <Shared.FieldGroup>
          <Shared.FieldLabel htmlFor="card-due">
            Dia de vencimento
          </Shared.FieldLabel>
          <Shared.TextInput
            id="card-due"
            type="text"
            inputMode="numeric"
            aria-invalid={Boolean(invalidFields.due)}
            disabled={submitting}
            value={dueDay}
            onChange={(e) => {
              setDueDay(e.target.value);
              if (invalidFields.due)
                setInvalidFields((p) => ({ ...p, due: false }));
            }}
          />
        </Shared.FieldGroup>
      </Shared.FormFieldsGrid>

      {displayError && (
        <Shared.FormErrorBanner role="alert">
          <FontAwesomeIcon icon={faCircleExclamation} aria-hidden="true" />
          <span>{displayError}</span>
        </Shared.FormErrorBanner>
      )}

      <Shared.FormFooter>
        <Shared.SecondaryActionButton
          type="button"
          disabled={submitting}
          onClick={onClose}
        >
          Cancelar
        </Shared.SecondaryActionButton>
        <Shared.PrimaryActionButton type="submit" disabled={submitting}>
          {submitting && (
            <FontAwesomeIcon icon={faSpinner} spin aria-hidden="true" />
          )}
          {submitting
            ? "Salvando..."
            : editingCard
              ? "Salvar alterações"
              : "Cadastrar cartão"}
        </Shared.PrimaryActionButton>
      </Shared.FormFooter>
    </C.CardModalForm>
  );
};

export default CardFormPanel;
