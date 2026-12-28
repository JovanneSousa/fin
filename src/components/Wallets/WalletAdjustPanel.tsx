import { useState, type FormEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faScaleBalanced, faXmark } from "@fortawesome/free-solid-svg-icons";
import type {
  AdjustWalletBalancePayload,
  WalletItem,
} from "../../Store/reducers/wallets";
import { formatarDataISO, toUtcNoonIso } from "../../Utils/Datas";
import { usePrivacy } from "../../contexts/Privacy/usePrivacy";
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

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = Number(targetBalance.replace(",", "."));
    if (Number.isNaN(parsed)) return;

    await onSubmit(wallet.id, {
      targetRealBalance: parsed,
      date: toUtcNoonIso(date),
      reason: reason.trim() || undefined,
    });
  };

  return (
    <Shared.PanelSurface>
      <Shared.FormPanel onSubmit={handleSubmit}>
        <Shared.FormHeader>
          <Shared.FormHeading>
            Conciliar saldo — {wallet.nickname || wallet.name}
          </Shared.FormHeading>
          <Shared.GhostIconButton
            type="button"
            aria-label="Fechar conciliação"
            onClick={onClose}
          >
            <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
          </Shared.GhostIconButton>
        </Shared.FormHeader>

        <Shared.FormFieldsGrid>
          <Shared.FieldGroup>
            <Shared.FieldLabel htmlFor="adjust-target">
              Novo saldo real (atual: {formatMoney(wallet.realBalance)})
            </Shared.FieldLabel>
            <Shared.TextInput
              id="adjust-target"
              type="text"
              className="tabular-nums"
              value={targetBalance}
              onChange={(e) => setTargetBalance(e.target.value)}
              required
            />
          </Shared.FieldGroup>

          <Shared.FieldGroup>
            <Shared.FieldLabel htmlFor="adjust-date">Data</Shared.FieldLabel>
            <Shared.TextInput
              id="adjust-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </Shared.FieldGroup>

          <Shared.FieldGroup>
            <Shared.FieldLabel htmlFor="adjust-reason">
              Motivo (opcional)
            </Shared.FieldLabel>
            <Shared.TextInput
              id="adjust-reason"
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Ex.: Conferência de extrato"
            />
          </Shared.FieldGroup>
        </Shared.FormFieldsGrid>

        {error && (
          <Shared.FormErrorBanner role="alert">{error}</Shared.FormErrorBanner>
        )}

        <Shared.FormFooter>
          <Shared.SecondaryActionButton type="button" onClick={onClose}>
            Cancelar
          </Shared.SecondaryActionButton>
          <Shared.PrimaryActionButton type="submit" disabled={submitting}>
            <FontAwesomeIcon icon={faScaleBalanced} aria-hidden="true" />
            {submitting ? "Conciliando..." : "Aplicar ajuste"}
          </Shared.PrimaryActionButton>
        </Shared.FormFooter>
      </Shared.FormPanel>
    </Shared.PanelSurface>
  );
};

export default WalletAdjustPanel;
