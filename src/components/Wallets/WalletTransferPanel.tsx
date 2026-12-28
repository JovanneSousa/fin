import { useState, type FormEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRightArrowLeft,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import type {
  TransferBetweenWalletsPayload,
  WalletItem,
} from "../../Store/reducers/wallets";
import { formatarDataISO, toUtcNoonIso } from "../../Utils/Datas";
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

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = Number(amount.replace(",", "."));
    if (!sourceId || !destId || sourceId === destId || !parsed || parsed <= 0) {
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

  return (
    <Shared.PanelSurface>
      <Shared.FormPanel onSubmit={handleSubmit}>
        <Shared.FormHeader>
          <Shared.FormHeading>Transferir entre carteiras</Shared.FormHeading>
          <Shared.GhostIconButton
            type="button"
            aria-label="Fechar transferência"
            onClick={onClose}
          >
            <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
          </Shared.GhostIconButton>
        </Shared.FormHeader>

        <Shared.FormFieldsGrid>
          <Shared.FieldGroup>
            <Shared.FieldLabel htmlFor="transfer-source">
              Carteira de origem
            </Shared.FieldLabel>
            <Shared.SelectInput
              id="transfer-source"
              value={sourceId}
              onChange={(e) => setSourceId(e.target.value)}
              required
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
              value={destId}
              onChange={(e) => setDestId(e.target.value)}
              required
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
              className="tabular-nums"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0,00"
              required
            />
          </Shared.FieldGroup>

          <Shared.FieldGroup>
            <Shared.FieldLabel htmlFor="transfer-date">Data</Shared.FieldLabel>
            <Shared.TextInput
              id="transfer-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </Shared.FieldGroup>

          <Shared.FieldGroup>
            <Shared.FieldLabel htmlFor="transfer-desc">
              Descrição (opcional)
            </Shared.FieldLabel>
            <Shared.TextInput
              id="transfer-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ex.: Reserva mensal"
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
          <Shared.PrimaryActionButton
            type="submit"
            disabled={submitting || sourceId === destId}
          >
            <FontAwesomeIcon icon={faArrowRightArrowLeft} aria-hidden="true" />
            {submitting ? "Transferindo..." : "Confirmar transferência"}
          </Shared.PrimaryActionButton>
        </Shared.FormFooter>
      </Shared.FormPanel>
    </Shared.PanelSurface>
  );
};

export default WalletTransferPanel;
