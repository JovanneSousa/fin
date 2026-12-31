import { useState, type FormEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRightArrowLeft,
  faCircleExclamation,
  faSpinner,
} from "@fortawesome/free-solid-svg-icons";
import type {
  TransferBetweenWalletsPayload,
  WalletItem,
} from "../../Store/reducers/wallets";
import { formatarDataISO, toUtcNoonIso } from "../../Utils/Datas";
import LoadingLocker from "../Planning/LoadingLocker";
import * as Shared from "../Transacoes/Phase0Styles";

interface WalletTransferPanelProps {
  wallets: WalletItem[];
  submitting: boolean;
  error: string | null;
  onSubmit: (payload: TransferBetweenWalletsPayload) => Promise<void>;
  onClose: () => void;
}

const WalletTransferPanel = ({
  wallets,
  submitting,
  error,
  onSubmit,
  onClose,
}: WalletTransferPanelProps) => {
  const [sourceId, setSourceId] = useState(wallets[0]?.id ?? "");
  const [destId, setDestId] = useState(wallets[1]?.id ?? "");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(() => formatarDataISO(new Date()));
  const [description, setDescription] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);
  const [sameWalletInvalid, setSameWalletInvalid] = useState(false);
  const [amountInvalid, setAmountInvalid] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setSameWalletInvalid(false);
    setAmountInvalid(false);

    if (!sourceId || !destId || sourceId === destId) {
      setSameWalletInvalid(true);
      setLocalError("Selecione carteiras de origem e destino diferentes.");
      return;
    }

    const parsed = Number(amount.replace(",", "."));
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setAmountInvalid(true);
      setLocalError("Informe um valor maior que zero para transferir.");
      return;
    }

    await onSubmit({
      sourceWalletId: sourceId,
      destinationWalletId: destId,
      amount: parsed,
      date: toUtcNoonIso(date),
      description: description.trim() || undefined,
    });
  };

  const displayError = localError ?? error;

  return (
    <Shared.FormPanel
      onSubmit={handleSubmit}
      noValidate
      aria-busy={submitting}
      style={{
        position: "relative",
        background: "transparent",
        padding: 0,
        borderBottom: "none",
      }}
    >
      <LoadingLocker visible={submitting} label="Realizando transferência..." />

      <Shared.FormFieldsGrid>
        <Shared.FieldGroup>
          <Shared.FieldLabel htmlFor="transfer-source">
            Carteira de origem
          </Shared.FieldLabel>
          <Shared.SelectInput
            id="transfer-source"
            aria-invalid={sameWalletInvalid}
            disabled={submitting}
            value={sourceId}
            onChange={(e) => {
              setSourceId(e.target.value);
              if (sameWalletInvalid) setSameWalletInvalid(false);
            }}
          >
            {wallets.map((w) => (
              <option key={w.id} value={w.id}>
                {w.nickname || w.name}
              </option>
            ))}
          </Shared.SelectInput>
        </Shared.FieldGroup>

        <Shared.FieldGroup>
          <Shared.FieldLabel htmlFor="transfer-dest">
            Carteira de destino
          </Shared.FieldLabel>
          <Shared.SelectInput
            id="transfer-dest"
            aria-invalid={sameWalletInvalid}
            disabled={submitting}
            value={destId}
            onChange={(e) => {
              setDestId(e.target.value);
              if (sameWalletInvalid) setSameWalletInvalid(false);
            }}
          >
            {wallets.map((w) => (
              <option key={w.id} value={w.id}>
                {w.nickname || w.name}
              </option>
            ))}
          </Shared.SelectInput>
        </Shared.FieldGroup>

        <Shared.FieldGroup>
          <Shared.FieldLabel htmlFor="transfer-amount">
            Valor (R$)
          </Shared.FieldLabel>
          <Shared.TextInput
            id="transfer-amount"
            type="text"
            inputMode="decimal"
            className="tabular-nums"
            aria-invalid={amountInvalid}
            disabled={submitting}
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              if (amountInvalid) setAmountInvalid(false);
            }}
            placeholder="0,00"
          />
        </Shared.FieldGroup>

        <Shared.FieldGroup>
          <Shared.FieldLabel htmlFor="transfer-date">Data</Shared.FieldLabel>
          <Shared.TextInput
            id="transfer-date"
            type="date"
            disabled={submitting}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </Shared.FieldGroup>

        <Shared.FieldGroup>
          <Shared.FieldLabel htmlFor="transfer-desc">
            Descrição (opcional)
          </Shared.FieldLabel>
          <Shared.TextInput
            id="transfer-desc"
            type="text"
            disabled={submitting}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ex.: Reserva mensal"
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
          <FontAwesomeIcon
            icon={submitting ? faSpinner : faArrowRightArrowLeft}
            spin={submitting}
            aria-hidden="true"
          />
          {submitting ? "Transferindo..." : "Confirmar transferência"}
        </Shared.PrimaryActionButton>
      </Shared.FormFooter>
    </Shared.FormPanel>
  );
};

export default WalletTransferPanel;
