import { useState, type FormEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleExclamation,
  faScaleBalanced,
  faSpinner,
} from "@fortawesome/free-solid-svg-icons";
import type {
  AdjustWalletBalancePayload,
  WalletItem,
} from "../../Store/reducers/wallets";
import { formatarDataISO, toUtcNoonIso } from "../../Utils/Datas";
import { usePrivacy } from "../../contexts/Privacy/usePrivacy";
import LoadingLocker from "../Planning/LoadingLocker";
import * as Shared from "../Transacoes/Phase0Styles";

interface WalletAdjustPanelProps {
  wallet: WalletItem;
  submitting: boolean;
  error: string | null;
  onSubmit: (
    walletId: string,
    payload: AdjustWalletBalancePayload,
  ) => Promise<void>;
  onClose: () => void;
}

const WalletAdjustPanel = ({
  wallet,
  submitting,
  error,
  onSubmit,
  onClose,
}: WalletAdjustPanelProps) => {
  const { formatMoney } = usePrivacy();
  const [targetBalance, setTargetBalance] = useState(
    String(wallet.realBalance),
  );
  const [date, setDate] = useState(() => formatarDataISO(new Date()));
  const [reason, setReason] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);
  const [balanceInvalid, setBalanceInvalid] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setBalanceInvalid(false);

    const trimmed = targetBalance.trim();
    const parsed = Number(trimmed.replace(",", "."));
    if (trimmed === "" || !Number.isFinite(parsed)) {
      setBalanceInvalid(true);
      setLocalError("Informe um novo saldo numérico válido.");
      return;
    }

    await onSubmit(wallet.id, {
      targetRealBalance: parsed,
      date: toUtcNoonIso(date),
      reason: reason.trim() || undefined,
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
      <LoadingLocker visible={submitting} label="Conciliando saldo..." />

      <Shared.FormFieldsGrid>
        <Shared.FieldGroup>
          <Shared.FieldLabel htmlFor="adjust-target">
            Novo saldo real (atual: {formatMoney(wallet.realBalance)})
          </Shared.FieldLabel>
          <Shared.TextInput
            id="adjust-target"
            type="text"
            inputMode="decimal"
            className="tabular-nums"
            aria-invalid={balanceInvalid}
            disabled={submitting}
            value={targetBalance}
            onChange={(e) => {
              setTargetBalance(e.target.value);
              if (balanceInvalid) setBalanceInvalid(false);
            }}
          />
        </Shared.FieldGroup>

        <Shared.FieldGroup>
          <Shared.FieldLabel htmlFor="adjust-date">Data</Shared.FieldLabel>
          <Shared.TextInput
            id="adjust-date"
            type="date"
            disabled={submitting}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </Shared.FieldGroup>

        <Shared.FieldGroup>
          <Shared.FieldLabel htmlFor="adjust-reason">
            Motivo (opcional)
          </Shared.FieldLabel>
          <Shared.TextInput
            id="adjust-reason"
            type="text"
            disabled={submitting}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Ex.: Conferência de extrato"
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
            icon={submitting ? faSpinner : faScaleBalanced}
            spin={submitting}
            aria-hidden="true"
          />
          {submitting ? "Conciliando..." : "Aplicar ajuste"}
        </Shared.PrimaryActionButton>
      </Shared.FormFooter>
    </Shared.FormPanel>
  );
};

export default WalletAdjustPanel;
