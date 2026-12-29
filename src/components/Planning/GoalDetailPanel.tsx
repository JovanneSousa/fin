import { useState, type FormEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowDown,
  faArrowUp,
  faPenToSquare,
  faTrashCan,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import {
  GoalContributionType,
  GoalLinkType,
  GoalStatus,
  type FinancialGoalItem,
  type GoalContributionPayload,
} from "../../Store/reducers/planning";
import { usePrivacy } from "../../contexts/Privacy/usePrivacy";
import {
  GOAL_LINK_LABELS,
  GOAL_PACE_META,
  GOAL_STATUS_LABELS,
} from "./constants";
import * as S from "./styles";

interface GoalDetailPanelProps {
  goal: FinancialGoalItem;
  loading: boolean;
  submitting: boolean;
  onEdit: (goal: FinancialGoalItem) => void;
  onDeleteGoal: (id: string) => Promise<void>;
  onContribute: (id: string, payload: GoalContributionPayload) => Promise<void>;
  onWithdraw: (id: string, payload: GoalContributionPayload) => Promise<void>;
  onDeleteContribution: (goalId: string, contributionId: string) => Promise<void>;
  onClose: () => void;
}

function formatDatePtBr(iso?: string | null): string {
  if (!iso) return "Sem prazo";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("pt-BR").format(d);
}

const GoalDetailPanel = ({
  goal,
  loading,
  submitting,
  onEdit,
  onDeleteGoal,
  onContribute,
  onWithdraw,
  onDeleteContribution,
  onClose,
}: GoalDetailPanelProps) => {
  const { formatMoney } = usePrivacy();

  const [movementMode, setMovementMode] = useState<
    "deposit" | "withdrawal" | null
  >(null);
  const [amount, setAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [confirmDeleteGoal, setConfirmDeleteGoal] = useState(false);
  const [confirmDeleteContribId, setConfirmDeleteContribId] = useState<
    string | null
  >(null);

  const isManual = goal.linkType === GoalLinkType.Manual;
  const isArchived = goal.status === GoalStatus.Archived;
  const paceMeta = GOAL_PACE_META[goal.paceStatus] ?? {
    label: "No ritmo",
    tone: "balance" as const,
  };

  const handleMovementSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsed = Number(amount.replace(",", "."));
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setError("Informe um valor maior que zero.");
      return;
    }

    if (movementMode === "withdrawal" && parsed > goal.currentAmount) {
      setError("O resgate não pode exceder o saldo atual da meta.");
      return;
    }

    const payload: GoalContributionPayload = {
      amount: parsed,
      notes: notes.trim() || null,
    };

    if (movementMode === "deposit") {
      await onContribute(goal.id, payload);
    } else if (movementMode === "withdrawal") {
      await onWithdraw(goal.id, payload);
    }

    setAmount("");
    setNotes("");
    setMovementMode(null);
  };

  return (
    <S.SurfaceCard aria-label={`Detalhes da meta ${goal.name}`}>
      <S.CardHeader>
        <div>
          <S.CardTitle>{goal.name}</S.CardTitle>
          <S.ActionsGroup>
            <S.Badge $tone={paceMeta.tone}>{paceMeta.label}</S.Badge>
            <S.Badge $tone="neutral">
              {GOAL_LINK_LABELS[goal.linkType]}
              {goal.walletReserveName
                ? ` · ${goal.walletReserveName}`
                : goal.walletName
                  ? ` · ${goal.walletName}`
                  : ""}
            </S.Badge>
            <S.Badge $tone="neutral">{GOAL_STATUS_LABELS[goal.status]}</S.Badge>
          </S.ActionsGroup>
        </div>

        <S.ActionsGroup>
          <S.IconActionButton
            type="button"
            aria-label={`Editar meta ${goal.name}`}
            title="Editar meta"
            onClick={() => onEdit(goal)}
          >
            <FontAwesomeIcon icon={faPenToSquare} aria-hidden="true" />
          </S.IconActionButton>
          <S.IconActionButton
            type="button"
            $danger
            aria-label={`Excluir meta ${goal.name}`}
            title="Excluir meta"
            onClick={() => setConfirmDeleteGoal(true)}
          >
            <FontAwesomeIcon icon={faTrashCan} aria-hidden="true" />
          </S.IconActionButton>
          <S.IconActionButton
            type="button"
            aria-label="Fechar detalhes da meta"
            title="Fechar"
            onClick={onClose}
          >
            <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
          </S.IconActionButton>
        </S.ActionsGroup>
      </S.CardHeader>

      {goal.description && <S.MutedText>{goal.description}</S.MutedText>}

      {confirmDeleteGoal && (
        <S.ConfirmBox>
          <p>
            Deseja excluir permanentemente a meta <strong>{goal.name}</strong>?
          </p>
          <S.ActionsGroup>
            <S.DangerButton
              type="button"
              disabled={submitting}
              onClick={() => void onDeleteGoal(goal.id)}
            >
              Confirmar exclusão
            </S.DangerButton>
            <S.SecondaryButton
              type="button"
              onClick={() => setConfirmDeleteGoal(false)}
            >
              Cancelar
            </S.SecondaryButton>
          </S.ActionsGroup>
        </S.ConfirmBox>
      )}

      <S.KpiGrid>
        <S.KpiCard>
          <S.KpiLabel>Acumulado</S.KpiLabel>
          <S.KpiValue $tone="income">
            {formatMoney(goal.currentAmount)}
          </S.KpiValue>
          <S.KpiMeta>{goal.progressPercent.toFixed(1)}% da meta</S.KpiMeta>
        </S.KpiCard>
        <S.KpiCard>
          <S.KpiLabel>Valor Alvo</S.KpiLabel>
          <S.KpiValue>{formatMoney(goal.targetAmount)}</S.KpiValue>
          <S.KpiMeta>
            Restante: {formatMoney(goal.remainingAmount)}
          </S.KpiMeta>
        </S.KpiCard>
        <S.KpiCard>
          <S.KpiLabel>Aporte Mensal Sugerido</S.KpiLabel>
          <S.KpiValue $tone="balance">
            {goal.suggestedMonthlyContribution != null
              ? formatMoney(goal.suggestedMonthlyContribution)
              : "Sem prazo"}
          </S.KpiValue>
          <S.KpiMeta>Prazo: {formatDatePtBr(goal.targetDate)}</S.KpiMeta>
        </S.KpiCard>
        <S.KpiCard>
          <S.KpiLabel>Início da Meta</S.KpiLabel>
          <S.KpiValue>{formatDatePtBr(goal.startDate)}</S.KpiValue>
          <S.KpiMeta>
            {goal.remainingDays != null
              ? goal.remainingDays >= 0
                ? `${goal.remainingDays} dia(s) restante(s)`
                : `${Math.abs(goal.remainingDays)} dia(s) em atraso`
              : "Sem data limite"}
          </S.KpiMeta>
        </S.KpiCard>
      </S.KpiGrid>

      {isManual && !isArchived && (
        <S.ActionsGroup>
          <S.PrimaryButton
            type="button"
            onClick={() => {
              setMovementMode("deposit");
              setError(null);
            }}
          >
            <FontAwesomeIcon icon={faArrowUp} aria-hidden="true" />
            Aportar
          </S.PrimaryButton>
          <S.SecondaryButton
            type="button"
            disabled={goal.currentAmount <= 0}
            onClick={() => {
              setMovementMode("withdrawal");
              setError(null);
            }}
          >
            <FontAwesomeIcon icon={faArrowDown} aria-hidden="true" />
            Resgatar
          </S.SecondaryButton>
        </S.ActionsGroup>
      )}

      {!isManual && (
        <S.Banner $tone="balance">
          <span>
            Saldo atualizado automaticamente a partir de{" "}
            <strong>
              {goal.walletReserveName
                ? `Caixinha ${goal.walletReserveName}`
                : `Carteira ${goal.walletName ?? ""}`}
            </strong>
            . Para movimentar este saldo, utilize a página Carteiras.
          </span>
        </S.Banner>
      )}

      {movementMode && (
        <S.FormPanel
          onSubmit={handleMovementSubmit}
          aria-label={
            movementMode === "deposit" ? "Registrar aporte" : "Registrar resgate"
          }
        >
          <S.CardTitle>
            {movementMode === "deposit"
              ? "Registrar Aporte Manual"
              : "Registrar Resgate Manual"}
          </S.CardTitle>

          <S.FormGrid>
            <S.Field>
              <label htmlFor="contrib-amount">Valor (R$)</label>
              <input
                id="contrib-amount"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0,00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </S.Field>

            <S.Field>
              <label htmlFor="contrib-notes">Observação (opcional)</label>
              <input
                id="contrib-notes"
                type="text"
                maxLength={255}
                placeholder="Ex.: Aporte mensal"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </S.Field>
          </S.FormGrid>

          {error && <S.FieldError role="alert">{error}</S.FieldError>}

          <S.ActionsGroup>
            <S.PrimaryButton type="submit" disabled={submitting}>
              Confirmar {movementMode === "deposit" ? "aporte" : "resgate"}
            </S.PrimaryButton>
            <S.SecondaryButton
              type="button"
              onClick={() => setMovementMode(null)}
            >
              Cancelar
            </S.SecondaryButton>
          </S.ActionsGroup>
        </S.FormPanel>
      )}

      {isManual && (
        <div>
          <S.CardTitle>Histórico de Movimentações</S.CardTitle>
          {loading ? (
            <S.MutedText>Carregando histórico...</S.MutedText>
          ) : !goal.contributions || goal.contributions.length === 0 ? (
            <S.MutedText>Nenhuma movimentação registrada ainda.</S.MutedText>
          ) : (
            goal.contributions.map((c) => {
              const isDeposit = c.type === GoalContributionType.Deposit;
              const isConfirming = confirmDeleteContribId === c.id;
              return (
                <div key={c.id}>
                  <S.ContributionRow>
                    <div>
                      <S.Badge $tone={isDeposit ? "income" : "expense"}>
                        {isDeposit ? "Aporte" : "Resgate"}
                      </S.Badge>{" "}
                      <S.TabularValue $tone={isDeposit ? "income" : "expense"}>
                        {isDeposit ? "+" : "-"}
                        {formatMoney(c.amount)}
                      </S.TabularValue>
                      <div>
                        <S.MutedText>
                          {formatDatePtBr(c.date)}
                          {c.notes ? ` · ${c.notes}` : ""}
                        </S.MutedText>
                      </div>
                    </div>

                    {!isArchived && (
                      <S.IconActionButton
                        type="button"
                        $danger
                        aria-label="Excluir movimentação"
                        title="Excluir movimentação"
                        onClick={() => setConfirmDeleteContribId(c.id)}
                      >
                        <FontAwesomeIcon icon={faTrashCan} aria-hidden="true" />
                      </S.IconActionButton>
                    )}
                  </S.ContributionRow>

                  {isConfirming && (
                    <S.ConfirmBox>
                      <p>Confirmar exclusão desta movimentação?</p>
                      <S.ActionsGroup>
                        <S.DangerButton
                          type="button"
                          disabled={submitting}
                          onClick={async () => {
                            await onDeleteContribution(goal.id, c.id);
                            setConfirmDeleteContribId(null);
                          }}
                        >
                          Excluir
                        </S.DangerButton>
                        <S.SecondaryButton
                          type="button"
                          onClick={() => setConfirmDeleteContribId(null)}
                        >
                          Cancelar
                        </S.SecondaryButton>
                      </S.ActionsGroup>
                    </S.ConfirmBox>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </S.SurfaceCard>
  );
};

export default GoalDetailPanel;
