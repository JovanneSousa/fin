import { useState, type FormEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark } from "@fortawesome/free-solid-svg-icons";
import type {
  CreateWalletPayload,
  UpdateWalletPayload,
  WalletItem,
  WalletType,
} from "../../Store/reducers/wallets";
import * as Shared from "../Transacoes/Phase0Styles";
import { WALLET_TYPE_LABELS } from "./constants";

interface WalletFormPanelProps {
  editingWallet: WalletItem | null;
  submitting: boolean;
  error: string | null;
  onCreate: (payload: CreateWalletPayload) => Promise<void>;
  onUpdate: (id: string, payload: UpdateWalletPayload) => Promise<void>;
  onClose: () => void;
}

const WalletFormPanel = ({
  editingWallet,
  submitting,
  error,
  onCreate,
  onUpdate,
  onClose,
}: WalletFormPanelProps) => {
  const [name, setName] = useState(editingWallet?.name ?? "");
  const [nickname, setNickname] = useState(editingWallet?.nickname ?? "");
  const [type, setType] = useState<WalletType>(editingWallet?.type ?? 0);
  const [initialBalance, setInitialBalance] = useState(
    editingWallet ? String(editingWallet.initialBalance) : "0",
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingWallet) {
      await onUpdate(editingWallet.id, {
        name: name.trim(),
        nickname: nickname.trim() || undefined,
        type,
      });
      return;
    }

    const parsedBalance = Number(initialBalance.replace(",", ".")) || 0;
    await onCreate({
      name: name.trim(),
      nickname: nickname.trim() || undefined,
      type,
      initialBalance: parsedBalance,
    });
  };

  return (
    <Shared.PanelSurface>
      <Shared.FormPanel onSubmit={handleSubmit}>
        <Shared.FormHeader>
          <Shared.FormHeading>
            {editingWallet ? "Editar carteira" : "Nova carteira"}
          </Shared.FormHeading>
          <Shared.GhostIconButton
            type="button"
            aria-label="Fechar formulário de carteira"
            onClick={onClose}
          >
            <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
          </Shared.GhostIconButton>
        </Shared.FormHeader>

        <Shared.FormFieldsGrid>
          <Shared.FieldGroup>
            <Shared.FieldLabel htmlFor="wallet-name">Nome</Shared.FieldLabel>
            <Shared.TextInput
              id="wallet-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex.: Conta Nubank"
              required
            />
          </Shared.FieldGroup>

          <Shared.FieldGroup>
            <Shared.FieldLabel htmlFor="wallet-nickname">
              Apelido (opcional)
            </Shared.FieldLabel>
            <Shared.TextInput
              id="wallet-nickname"
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="Ex.: Nubank"
            />
          </Shared.FieldGroup>

          <Shared.FieldGroup>
            <Shared.FieldLabel htmlFor="wallet-type">Tipo</Shared.FieldLabel>
            <Shared.SelectInput
              id="wallet-type"
              value={type}
              onChange={(e) => setType(Number(e.target.value) as WalletType)}
            >
              {(Object.entries(WALLET_TYPE_LABELS) as [string, string][]).map(
                ([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ),
              )}
            </Shared.SelectInput>
          </Shared.FieldGroup>

          {!editingWallet && (
            <Shared.FieldGroup>
              <Shared.FieldLabel htmlFor="wallet-initial">
                Saldo inicial (R$)
              </Shared.FieldLabel>
              <Shared.TextInput
                id="wallet-initial"
                type="text"
                className="tabular-nums"
                value={initialBalance}
                onChange={(e) => setInitialBalance(e.target.value)}
                placeholder="0,00"
              />
            </Shared.FieldGroup>
          )}
        </Shared.FormFieldsGrid>

        {error && (
          <Shared.FormErrorBanner role="alert">{error}</Shared.FormErrorBanner>
        )}

        <Shared.FormFooter>
          <Shared.SecondaryActionButton type="button" onClick={onClose}>
            Cancelar
          </Shared.SecondaryActionButton>
          <Shared.PrimaryActionButton type="submit" disabled={submitting}>
            {submitting
              ? "Salvando..."
              : editingWallet
                ? "Salvar alterações"
                : "Criar carteira"}
          </Shared.PrimaryActionButton>
        </Shared.FormFooter>
      </Shared.FormPanel>
    </Shared.PanelSurface>
  );
};

export default WalletFormPanel;
