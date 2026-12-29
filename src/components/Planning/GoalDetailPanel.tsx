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
import * as P from "./styles";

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
    <P.SurfaceCard aria-label={`Detalhes da meta ${goal.name}`}>
      <P.CardHeader>
        <div>
          <P.CardTitle>{goal.name}</P.CardTitle>
          <P.ActionsGroup>
            <P.Badge $tone={paceMeta.tone}>{paceMeta.label}</P.Badge>
            <P.Badge $tone="neutral">
              {GOAL_LINK_LABELS[goal.linkType]}
              {goal.walletReserveName
                ? ` · ${goal.walletReserveName}`
                : goal.walletName
                  ? ` · ${goal.walletName}`
                  : ""}
            </P.Badge>
            <P.Badge $tone="neutral">{GOAL_STATUS_LABELS[goal.status]}</P.Badge>
          </P.ActionsGroup>
        </div>

        <P.ActionsGroup>
          <P.IconActionButton
            type="button"
            aria-label={`Editar meta ${goal.name}`}
            title="Editar meta"
            onClick={() => onEdit(goal)}
          >
            <FontAwesomeIcon icon={faPenToSquare} aria-hidden="true" />
          </P.IconActionButton>
          <P.IconActionButton
            type="button"
            $danger
            aria-label={`Excluir meta ${goal.name}`}
            title="Excluir meta"
            onClick={() => setConfirmDeleteGoal(true)}
          >
            <FontAwesomeIcon icon={faTrashCan} aria-hidden="true" />
          </P.IconActionButton>
          <P.IconActionButton
            type="button"
            aria-label="Fechar detalhes da meta"
            title="Fechar"
            onClick={onClose}
          >
            <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
          </P.IconActionButton>
        </P.ActionsGroup>
      </P.CardHeader>

      {goal.description && <P.MutedText>{goal.description}</P.MutedText>}

      {confirmDeleteGoal && (
        <P.ConfirmBox>
          <p>
            Deseja excluir permanentemente a meta <strong>{goal.name}</strong>?
          </p>
          <P.ActionsGroup>
            <P.DangerButton
              type="button"
              disabled={submitting}
              onClick={() => void onDeleteGoal(goal.id)}
            >
              Confirmar exclusão
            </P.DangerButton>
            <P.SecondaryButton
              type="button"
              onClick={() => setConfirmDeleteGoal(false)}
            >
              Cancelar
            </P.SecondaryButton>
          </P.ActionsGroup>
        </P.ConfirmBox>
      )}

      <P.KpiGrid>
        <P.KpiCard>
          <P.KpiLabel>Acumulado</P.KpiLabel>
          <P.KpiValue $tone="income">
            {formatMoney(goal.currentAmount)}
          </P.KpiValue>
          <P.KpiMeta>{goal.progressPercent.toFixed(1)}% da meta</P.KpiMeta>
        </P.KpiCard>
        <P.KpiCard>
          <P.KpiLabel>Valor Alvo</P.KpiLabel>
          <P.KpiValue>{formatMoney(goal.targetAmount)}</P.KpiValue>
          <P.KpiMeta>
            Restante: {formatMoney(goal.remainingAmount)}
          </P.KpiMeta>
        </P.KpiCard>
        <P.KpiCard>
          <P.KpiLabel>Aporte Mensal Sugerido</P.KpiLabel>
          <P.KpiValue $tone="balance">
            {goal.suggestedMonthlyContribution != null
              ? formatMoney(goal.suggestedMonthlyContribution)
              : "Sem prazo"}
          </P.KpiValue>
          <P.KpiMeta>Prazo: {formatDatePtBr(goal.targetDate)}</P.KpiMeta>
        </P.KpiCard>
        <P.KpiCard>
          <P.KpiLabel>Início da Meta</P.KpiLabel>
          <P.KpiValue>{formatDatePtBr(goal.startDate)}</P.KpiValue>
          <P.KpiMeta>
            {goal.remainingDays != null
              ? goal.remainingDays >= 0
                ? `${goal.remainingDays} dia(s) restante(s)`
                : `${Math.abs(goal.remainingDays)} dia(s) em atraso`
              : "Sem data limite"}
          </P.KpiMeta>
        </P.KpiCard>
      </P.KpiGrid>

      {isManual && !isArchived && (
        <P.ActionsGroup>
          <P.PrimaryButton
            type="button"
            onClick={() => {
              setMovementMode("deposit");
              setError(null);
            }}
          >
            <FontAwesomeIcon icon={faArrowUp} aria-hidden="true" />
            Aportar
          </P.PrimaryButton>
          <P.SecondaryButton
            type="button"
            disabled={goal.currentAmount <= 0}
            onClick={() => {
              setMovementMode("withdrawal");
              setError(null);
            }}
          >
            <FontAwesomeIcon icon={faArrowDown} aria-hidden="true" />
            Resgatar
          </P.SecondaryButton>
        </P.ActionsGroup>
      )}

      {!isManual && (
        <P.Banner $tone="balance">
          <span>
            Saldo atualizado automaticamente a partir de{" "}
            <strong>
              {goal.walletReserveName
                ? `Caixinha ${goal.walletReserveName}`
                : `Carteira ${goal.walletName ?? ""}`}
            </strong>
            . Para movimentar este saldo, utilize a página Carteiras.
          </span>
        </P.Banner>
      )}

      {movementMode && (
        <P.FormPanel
          onSubmit={handleMovementSubmit}
          aria-label={
            movementMode === "deposit" ? "Registrar aporte" : "Registrar resgate"
          }
        >
          <P.CardTitle>
            {movementMode === "deposit"
              ? "Registrar Aporte Manual"
              : "Registrar Resgate Manual"}
          </P.CardTitle>

          <P.FormGrid>
            <P.Field>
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
            </P.Field>

            <P.Field>
              <label htmlFor="contrib-notes">Observação (opcional)</label>
              <input
                id="contrib-notes"
                type="text"
                maxLength={255}
                placeholder="Ex.: Aporte mensal"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </P.Field>
          </P.FormGrid>

          {error && <P.FieldError role="alert">{error}</P.FieldError>}

          <P.ActionsGroup>
            <P.PrimaryButton type="submit" disabled={submitting}>
              Confirmar {movementMode === "deposit" ? "aporte" : "resgate"}
            </P.PrimaryButton>
            <P.SecondaryButton
              type="button"
              onClick={() => setMovementMode(null)}
            >
              Cancelar
            </P.SecondaryButton>
          </P.ActionsGroup>
        </P.FormPanel>
      )}

      {isManual && (
        <div>
          <P.CardTitle>Histórico de Movimentações</P.CardTitle>
          {loading ? (
            <P.MutedText>Carregando histórico...</P.MutedText>
          ) : !goal.contributions || goal.contributions.length === 0 ? (
            <P.MutedText>Nenhuma movimentação registrada ainda.</P.MutedText>
          ) : (
            goal.contributions.map((c) => {
              const isDeposit = c.type === GoalContributionType.Deposit;
              const isConfirming = confirmDeleteContribId === c.id;
              return (
                <div key={c.id}>
                  <P.ContributionRow>
                    <div>
                      <P.Badge $tone={isDeposit ? "income" : "expense"}>
                        {isDeposit ? "Aporte" : "Resgate"}
                      </P.Badge>{" "}
                      <P.TabularValue $tone={isDeposit ? "income" : "expense"}>
                        {isDeposit ? "+" : "-"}
                        {formatMoney(c.amount)}
                      </P.TabularValue>
                      <div>
                        <P.MutedText>
                          {formatDatePtBr(c.date)}
                          {c.notes ? ` · ${c.notes}` : ""}
                        </P.MutedText>
                      </div>
                    </div>

                    {!isArchived && (
                      <P.IconActionButton
                        type="button"
                        $danger
                        aria-label="Excluir movimentação"
                        title="Excluir movimentação"
                        onClick={() => setConfirmDeleteContribId(c.id)}
                      >
                        <FontAwesomeIcon icon={faTrashCan} aria-hidden="true" />
                      </P.IconActionButton>
                    )}
                  </P.ContributionRow>

                  {isConfirming && (
                    <P.ConfirmBox>
                      <p>Confirmar exclusão desta movimentação?</p>
                      <P.ActionsGroup>
                        <P.DangerButton
                          type="button"
                          disabled={submitting}
                          onClick={async () => {
                            await onDeleteContribution(goal.id, c.id);
                            setConfirmDeleteContribId(null);
                          }}
                        >
                          Excluir
                        </P.DangerButton>
                        <P.SecondaryButton
                          type="button"
                          onClick={() => setConfirmDeleteContribId(null)}
                        >
                          Cancelar
                        </P.SecondaryButton>
                      </P.ActionsGroup>
                    </P.ConfirmBox>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </P.SurfaceCard>
  );
};

export default GoalDetailPanel;
