import { useState, type FormEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleExclamation,
  faSpinner,
} from "@fortawesome/free-solid-svg-icons";
import type {
  CreateWalletPayload,
  UpdateWalletPayload,
  WalletItem,
  WalletType,
} from "../../Store/reducers/wallets";
import LoadingLocker from "../Planning/LoadingLocker";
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
  const [localError, setLocalError] = useState<string | null>(null);
  const [nameInvalid, setNameInvalid] = useState(false);
  const [balanceInvalid, setBalanceInvalid] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setNameInvalid(false);
    setBalanceInvalid(false);

    if (name.trim().length < 2) {
      setNameInvalid(true);
      setLocalError("Informe o nome da carteira (mínimo 2 caracteres).");
      return;
    }

    if (editingWallet) {
      await onUpdate(editingWallet.id, {
        name: name.trim(),
        nickname: nickname.trim() || undefined,
        type,
      });
      return;
    }

    const rawBalance = initialBalance.trim();
    const parsedBalance =
      rawBalance === "" ? 0 : Number(rawBalance.replace(",", "."));
    if (!Number.isFinite(parsedBalance)) {
      setBalanceInvalid(true);
      setLocalError("Informe um saldo inicial numérico válido.");
      return;
    }

    await onCreate({
      name: name.trim(),
      nickname: nickname.trim() || undefined,
      type,
      initialBalance: parsedBalance,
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
      <LoadingLocker
        visible={submitting}
        label={editingWallet ? "Atualizando carteira..." : "Criando carteira..."}
      />

      <Shared.FormFieldsGrid>
        <Shared.FieldGroup>
          <Shared.FieldLabel htmlFor="wallet-name">Nome</Shared.FieldLabel>
          <Shared.TextInput
            id="wallet-name"
            type="text"
            aria-invalid={nameInvalid}
            disabled={submitting}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (nameInvalid) setNameInvalid(false);
            }}
            placeholder="Ex.: Conta Nubank"
          />
        </Shared.FieldGroup>

        <Shared.FieldGroup>
          <Shared.FieldLabel htmlFor="wallet-nickname">
            Apelido (opcional)
          </Shared.FieldLabel>
          <Shared.TextInput
            id="wallet-nickname"
            type="text"
            disabled={submitting}
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="Ex.: Nubank"
          />
        </Shared.FieldGroup>

        <Shared.FieldGroup>
          <Shared.FieldLabel htmlFor="wallet-type">Tipo</Shared.FieldLabel>
          <Shared.SelectInput
            id="wallet-type"
            disabled={submitting}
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
              inputMode="decimal"
              className="tabular-nums"
              aria-invalid={balanceInvalid}
              disabled={submitting}
              value={initialBalance}
              onChange={(e) => {
                setInitialBalance(e.target.value);
                if (balanceInvalid) setBalanceInvalid(false);
              }}
              placeholder="0,00"
            />
          </Shared.FieldGroup>
        )}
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
            : editingWallet
              ? "Salvar alterações"
              : "Criar carteira"}
        </Shared.PrimaryActionButton>
      </Shared.FormFooter>
    </Shared.FormPanel>
  );
};

export default WalletFormPanel;
