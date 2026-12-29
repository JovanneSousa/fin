import { useMemo, useState, type FormEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faXmark } from "@fortawesome/free-solid-svg-icons";
import type { WalletItem } from "../../Store/reducers/wallets";
import {
  GoalLinkType,
  GoalStatus,
  type CreateFinancialGoalPayload,
  type FinancialGoalItem,
  type GoalLinkTypeValue,
  type GoalStatusValue,
  type UpdateFinancialGoalPayload,
} from "../../Store/reducers/planning";
import { GOAL_LINK_LABELS, GOAL_STATUS_LABELS } from "./constants";
import * as S from "./styles";

interface GoalFormPanelProps {
  wallets: WalletItem[];
  editingGoal: FinancialGoalItem | null;
  submitting: boolean;
  onCreate: (payload: CreateFinancialGoalPayload) => Promise<void>;
  onUpdate: (id: string, payload: UpdateFinancialGoalPayload) => Promise<void>;
  onCancel: () => void;
}

function toDateInputValue(iso?: string | null): string {
  if (!iso) return "";
  return iso.slice(0, 10);
}

const GoalFormPanel = ({
  wallets,
  editingGoal,
  submitting,
  onCreate,
  onUpdate,
  onCancel,
}: GoalFormPanelProps) => {
  const activeWallets = useMemo(
    () => wallets.filter((w) => w.isActive),
    [wallets],
  );
  const activeReserves = useMemo(
    () =>
      activeWallets.flatMap((w) =>
        (w.reserves ?? [])
          .filter((r) => r.isActive)
          .map((r) => ({ ...r, walletName: w.name })),
      ),
    [activeWallets],
  );

  const [name, setName] = useState(editingGoal?.name ?? "");
  const [nickname, setNickname] = useState(editingGoal?.nickname ?? "");
  const [description, setDescription] = useState(editingGoal?.description ?? "");
  const [targetAmount, setTargetAmount] = useState(
    editingGoal ? String(editingGoal.targetAmount) : "",
  );
  const [initialAmount, setInitialAmount] = useState("0");
  const [targetDate, setTargetDate] = useState(
    toDateInputValue(editingGoal?.targetDate),
  );
  const [linkType, setLinkType] = useState<GoalLinkTypeValue>(
    editingGoal?.linkType ?? GoalLinkType.Manual,
  );
  const [walletId, setWalletId] = useState(
    editingGoal?.walletId ?? activeWallets[0]?.id ?? "",
  );
  const [walletReserveId, setWalletReserveId] = useState(
    editingGoal?.walletReserveId ?? activeReserves[0]?.id ?? "",
  );
  const [status, setStatus] = useState<GoalStatusValue>(
    editingGoal?.status ?? GoalStatus.Active,
  );
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    if (trimmedName.length < 2) {
      setError("Informe um nome com pelo menos 2 caracteres.");
      return;
    }

    const parsedTarget = Number(targetAmount.replace(",", "."));
    if (!Number.isFinite(parsedTarget) || parsedTarget <= 0) {
      setError("Informe um valor alvo maior que zero.");
      return;
    }

    if (linkType === GoalLinkType.Wallet && !walletId) {
      setError("Selecione a carteira vinculada.");
      return;
    }

    if (linkType === GoalLinkType.WalletReserve && !walletReserveId) {
      setError("Selecione a caixinha vinculada.");
      return;
    }

    const targetDateIso = targetDate ? `${targetDate}T00:00:00.000Z` : null;

    if (editingGoal) {
      await onUpdate(editingGoal.id, {
        name: trimmedName,
        nickname: nickname.trim() || null,
        description: description.trim() || null,
        targetAmount: parsedTarget,
        targetDate: targetDateIso,
        linkType,
        walletId: linkType === GoalLinkType.Wallet ? walletId : null,
        walletReserveId:
          linkType === GoalLinkType.WalletReserve ? walletReserveId : null,
        status,
      });
    } else {
      const parsedInitial =
        linkType === GoalLinkType.Manual
          ? Number(initialAmount.replace(",", ".")) || 0
          : 0;
      if (parsedInitial < 0) {
        setError("O saldo inicial não pode ser negativo.");
        return;
      }

      await onCreate({
        name: trimmedName,
        nickname: nickname.trim() || null,
        description: description.trim() || null,
        targetAmount: parsedTarget,
        initialAmount: parsedInitial,
        targetDate: targetDateIso,
        linkType,
        walletId: linkType === GoalLinkType.Wallet ? walletId : null,
        walletReserveId:
          linkType === GoalLinkType.WalletReserve ? walletReserveId : null,
      });
    }
  };

  return (
    <S.FormPanel
      onSubmit={handleSubmit}
      aria-label={editingGoal ? "Editar meta financeira" : "Nova meta financeira"}
    >
      <S.CardHeader>
        <S.CardTitle>
          {editingGoal ? `Editar meta — ${editingGoal.name}` : "Nova Meta Financeira"}
        </S.CardTitle>
        <S.IconActionButton
          type="button"
          aria-label="Fechar formulário de meta"
          title="Fechar"
          onClick={onCancel}
        >
          <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
        </S.IconActionButton>
      </S.CardHeader>

      <S.FormGrid>
        <S.Field>
          <label htmlFor="goal-name">Nome da meta</label>
          <input
            id="goal-name"
            type="text"
            maxLength={100}
            placeholder="Ex.: Reserva de Emergência"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </S.Field>

        <S.Field>
          <label htmlFor="goal-nickname">Apelido (opcional)</label>
          <input
            id="goal-nickname"
            type="text"
            maxLength={60}
            placeholder="Ex.: Emergência"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
          />
        </S.Field>

        <S.Field>
          <label htmlFor="goal-target">Valor alvo (R$)</label>
          <input
            id="goal-target"
            type="number"
            step="0.01"
            min="0.01"
            placeholder="0,00"
            value={targetAmount}
            onChange={(e) => setTargetAmount(e.target.value)}
            required
          />
        </S.Field>

        <S.Field>
          <label htmlFor="goal-target-date">Prazo alvo (opcional)</label>
          <input
            id="goal-target-date"
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
          />
        </S.Field>

        <S.Field>
          <label htmlFor="goal-link-type">Acompanhamento de saldo</label>
          <select
            id="goal-link-type"
            value={linkType}
            onChange={(e) =>
              setLinkType(Number(e.target.value) as GoalLinkTypeValue)
            }
          >
            <option value={GoalLinkType.Manual}>
              {GOAL_LINK_LABELS[GoalLinkType.Manual]} (aportes manuais)
            </option>
            <option value={GoalLinkType.Wallet}>
              {GOAL_LINK_LABELS[GoalLinkType.Wallet]} (saldo automático)
            </option>
            <option value={GoalLinkType.WalletReserve}>
              {GOAL_LINK_LABELS[GoalLinkType.WalletReserve]} (saldo da caixinha)
            </option>
          </select>
        </S.Field>

        {!editingGoal && linkType === GoalLinkType.Manual && (
          <S.Field>
            <label htmlFor="goal-initial">Saldo inicial (R$)</label>
            <input
              id="goal-initial"
              type="number"
              step="0.01"
              min="0"
              value={initialAmount}
              onChange={(e) => setInitialAmount(e.target.value)}
            />
          </S.Field>
        )}

        {linkType === GoalLinkType.Wallet && (
          <S.Field>
            <label htmlFor="goal-wallet">Carteira vinculada</label>
            <select
              id="goal-wallet"
              value={walletId}
              onChange={(e) => setWalletId(e.target.value)}
            >
              {activeWallets.length === 0 ? (
                <option value="">Nenhuma carteira ativa</option>
              ) : (
                activeWallets.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))
              )}
            </select>
          </S.Field>
        )}

        {linkType === GoalLinkType.WalletReserve && (
          <S.Field>
            <label htmlFor="goal-reserve">Caixinha vinculada</label>
            <select
              id="goal-reserve"
              value={walletReserveId}
              onChange={(e) => setWalletReserveId(e.target.value)}
            >
              {activeReserves.length === 0 ? (
                <option value="">Nenhuma caixinha ativa</option>
              ) : (
                activeReserves.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.walletName})
                  </option>
                ))
              )}
            </select>
          </S.Field>
        )}

        {editingGoal && (
          <S.Field>
            <label htmlFor="goal-status">Status da meta</label>
            <select
              id="goal-status"
              value={status}
              onChange={(e) =>
                setStatus(Number(e.target.value) as GoalStatusValue)
              }
            >
              {Object.entries(GOAL_STATUS_LABELS).map(([val, label]) => (
                <option key={val} value={val}>
                  {label}
                </option>
              ))}
            </select>
          </S.Field>
        )}
      </S.FormGrid>

      <S.Field>
        <label htmlFor="goal-description">Descrição (opcional)</label>
        <input
          id="goal-description"
          type="text"
          maxLength={500}
          placeholder="Objetivo ou observações da meta"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </S.Field>

      {error && <S.FieldError role="alert">{error}</S.FieldError>}

      <S.ActionsGroup>
        <S.PrimaryButton type="submit" disabled={submitting}>
          <FontAwesomeIcon icon={faCheck} aria-hidden="true" />
          {editingGoal ? "Salvar alterações" : "Criar meta"}
        </S.PrimaryButton>
        <S.SecondaryButton type="button" onClick={onCancel}>
          Cancelar
        </S.SecondaryButton>
      </S.ActionsGroup>
    </S.FormPanel>
  );
};

export default GoalFormPanel;
