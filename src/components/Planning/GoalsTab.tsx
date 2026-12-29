import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faEye,
  faPenToSquare,
  faPlus,
  faRotateRight,
} from "@fortawesome/free-solid-svg-icons";
import usePlanning from "../../Hooks/usePlanning";
import useWallets from "../../Hooks/useWallets";
import { usePrivacy } from "../../contexts/Privacy/usePrivacy";
import { useToast } from "../../contexts/Toast/useToast";
import SkeletonCustom from "../SkeletonCustom";
import GoalFormPanel from "./GoalFormPanel";
import GoalDetailPanel from "./GoalDetailPanel";
import {
  GOAL_LINK_LABELS,
  GOAL_PACE_META,
  GOAL_STATUS_LABELS,
} from "./constants";
import {
  contributeGoal,
  createGoal,
  deleteGoal,
  deleteGoalContribution,
  GoalStatus,
  updateGoal,
  withdrawGoal,
  type CreateFinancialGoalPayload,
  type FinancialGoalItem,
  type GoalContributionPayload,
  type GoalStatusValue,
  type UpdateFinancialGoalPayload,
} from "../../Store/reducers/planning";
import * as S from "./styles";

const STATUS_FILTERS: Array<{ label: string; value?: GoalStatusValue }> = [
  { label: "Todas", value: undefined },
  { label: GOAL_STATUS_LABELS[GoalStatus.Active], value: GoalStatus.Active },
  {
    label: GOAL_STATUS_LABELS[GoalStatus.Completed],
    value: GoalStatus.Completed,
  },
  { label: GOAL_STATUS_LABELS[GoalStatus.Paused], value: GoalStatus.Paused },
  {
    label: GOAL_STATUS_LABELS[GoalStatus.Archived],
    value: GoalStatus.Archived,
  },
];

const GoalsTab = () => {
  const {
    goals,
    selectedGoal,
    loadGoals,
    loadGoalDetail,
    resetSelectedGoal,
    addGoal,
    editGoal,
    removeGoal,
    addGoalContribution,
    addGoalWithdrawal,
    removeGoalContribution,
  } = usePlanning();
  const { wallets } = useWallets(true);
  const { formatMoney } = usePrivacy();
  const { showSuccess, showError } = useToast();

  const [statusFilter, setStatusFilter] = useState<GoalStatusValue | undefined>(
    undefined,
  );
  const [formOpen, setFormOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<FinancialGoalItem | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    void loadGoals(statusFilter !== undefined ? { status: statusFilter } : undefined);
  }, [statusFilter, loadGoals]);

  const currentFilters =
    statusFilter !== undefined ? { status: statusFilter } : undefined;
  const data = goals.data;
  const items = data?.items ?? [];

  const handleCreate = async (payload: CreateFinancialGoalPayload) => {
    setSubmitting(true);
    try {
      const res = await addGoal(payload, currentFilters);
      if (createGoal.fulfilled.match(res)) {
        showSuccess("Meta financeira criada com sucesso.");
        setFormOpen(false);
      } else {
        showError((res.payload as string) || "Erro ao criar meta.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (
    id: string,
    payload: UpdateFinancialGoalPayload,
  ) => {
    setSubmitting(true);
    try {
      const res = await editGoal(id, payload, currentFilters);
      if (updateGoal.fulfilled.match(res)) {
        showSuccess("Meta atualizada com sucesso.");
        setFormOpen(false);
        setEditingGoal(null);
      } else {
        showError((res.payload as string) || "Erro ao atualizar meta.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteGoal = async (id: string) => {
    setSubmitting(true);
    try {
      const res = await removeGoal(id, currentFilters);
      if (deleteGoal.fulfilled.match(res)) {
        showSuccess("Meta excluída.");
      } else {
        showError((res.payload as string) || "Erro ao excluir meta.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleContribute = async (
    id: string,
    payload: GoalContributionPayload,
  ) => {
    setSubmitting(true);
    try {
      const res = await addGoalContribution(id, payload, currentFilters);
      if (contributeGoal.fulfilled.match(res)) {
        showSuccess("Aporte registrado com sucesso.");
      } else {
        showError((res.payload as string) || "Erro ao registrar aporte.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleWithdraw = async (
    id: string,
    payload: GoalContributionPayload,
  ) => {
    setSubmitting(true);
    try {
      const res = await addGoalWithdrawal(id, payload, currentFilters);
      if (withdrawGoal.fulfilled.match(res)) {
        showSuccess("Resgate registrado com sucesso.");
      } else {
        showError((res.payload as string) || "Erro ao registrar resgate.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteContribution = async (
    goalId: string,
    contributionId: string,
  ) => {
    setSubmitting(true);
    try {
      const res = await removeGoalContribution(
        goalId,
        contributionId,
        currentFilters,
      );
      if (deleteGoalContribution.fulfilled.match(res)) {
        showSuccess("Movimentação excluída.");
      } else {
        showError((res.payload as string) || "Erro ao excluir movimentação.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (goals.status === "loading" && !data) {
    return (
      <S.KpiGrid>
        <SkeletonCustom altura="96px" largura="100%" />
        <SkeletonCustom altura="96px" largura="100%" />
        <SkeletonCustom altura="96px" largura="100%" />
        <SkeletonCustom altura="96px" largura="100%" />
      </S.KpiGrid>
    );
  }

  if (goals.status === "failed" && !data) {
    return (
      <S.EmptyState>
        <p>{goals.error ?? "Erro ao carregar metas financeiras."}</p>
        <S.SecondaryButton
          type="button"
          onClick={() => void loadGoals(currentFilters)}
        >
          <FontAwesomeIcon icon={faRotateRight} aria-hidden="true" />
          Tentar novamente
        </S.SecondaryButton>
      </S.EmptyState>
    );
  }

  return (
    <>
      <S.KpiGrid>
        <S.KpiCard>
          <S.KpiLabel>Total Acumulado</S.KpiLabel>
          <S.KpiValue $tone="income">
            {formatMoney(data?.totalCurrentAmount ?? 0)}
          </S.KpiValue>
          <S.KpiMeta>
            {(data?.overallProgressPercent ?? 0).toFixed(1)}% do objetivo global
          </S.KpiMeta>
        </S.KpiCard>
        <S.KpiCard>
          <S.KpiLabel>Objetivo Total</S.KpiLabel>
          <S.KpiValue>{formatMoney(data?.totalTargetAmount ?? 0)}</S.KpiValue>
          <S.KpiMeta>{data?.totalGoals ?? 0} meta(s) cadastrada(s)</S.KpiMeta>
        </S.KpiCard>
        <S.KpiCard>
          <S.KpiLabel>Ativas / Concluídas</S.KpiLabel>
          <S.KpiValue $tone="balance">
            {data?.activeCount ?? 0} / {data?.completedCount ?? 0}
          </S.KpiValue>
          <S.KpiMeta>Em andamento e concluídas</S.KpiMeta>
        </S.KpiCard>
        <S.KpiCard>
          <S.KpiLabel>Metas Vencidas</S.KpiLabel>
          <S.KpiValue $tone={(data?.overdueCount ?? 0) > 0 ? "expense" : "income"}>
            {data?.overdueCount ?? 0}
          </S.KpiValue>
          <S.KpiMeta>Abaixo do alvo após o prazo</S.KpiMeta>
        </S.KpiCard>
      </S.KpiGrid>

      <S.Toolbar>
        <S.FilterPills role="group" aria-label="Filtrar metas por status">
          {STATUS_FILTERS.map((f) => (
            <S.FilterPill
              key={f.label}
              type="button"
              $active={statusFilter === f.value}
              onClick={() => setStatusFilter(f.value)}
            >
              {f.label}
            </S.FilterPill>
          ))}
        </S.FilterPills>

        <S.PrimaryButton
          type="button"
          onClick={() => {
            setEditingGoal(null);
            setFormOpen(true);
          }}
        >
          <FontAwesomeIcon icon={faPlus} aria-hidden="true" />
          Nova Meta
        </S.PrimaryButton>
      </S.Toolbar>

      {formOpen && (
        <GoalFormPanel
          wallets={wallets}
          editingGoal={editingGoal}
          submitting={submitting}
          onCreate={handleCreate}
          onUpdate={handleUpdate}
          onCancel={() => {
            setFormOpen(false);
            setEditingGoal(null);
          }}
        />
      )}

      {items.length === 0 ? (
        <S.EmptyState>
          <p>
            Nenhuma meta encontrada para o filtro selecionado. Crie uma meta
            manual ou vincule a uma carteira/caixinha para acompanhar seu ritmo.
          </p>
          <S.PrimaryButton
            type="button"
            onClick={() => {
              setEditingGoal(null);
              setFormOpen(true);
            }}
          >
            <FontAwesomeIcon icon={faPlus} aria-hidden="true" />
            Criar primeira meta
          </S.PrimaryButton>
        </S.EmptyState>
      ) : (
        <S.CardsGrid>
          {items.map((goal) => {
            const paceMeta = GOAL_PACE_META[goal.paceStatus] ?? {
              label: "No ritmo",
              tone: "balance" as const,
            };
            const isSelected = selectedGoal.data?.id === goal.id;

            return (
              <S.ItemCard key={goal.id} $selected={isSelected}>
                <S.RowBetween>
                  <div>
                    <S.CardTitle>{goal.name}</S.CardTitle>
                    <S.MutedText>
                      {GOAL_LINK_LABELS[goal.linkType]}
                      {goal.walletReserveName
                        ? ` · ${goal.walletReserveName}`
                        : goal.walletName
                          ? ` · ${goal.walletName}`
                          : ""}
                    </S.MutedText>
                  </div>

                  <S.ActionsGroup>
                    <S.Badge $tone={paceMeta.tone}>{paceMeta.label}</S.Badge>
                    <S.IconActionButton
                      type="button"
                      aria-label={`Editar meta ${goal.name}`}
                      title="Editar meta"
                      onClick={() => {
                        setEditingGoal(goal);
                        setFormOpen(true);
                      }}
                    >
                      <FontAwesomeIcon icon={faPenToSquare} aria-hidden="true" />
                    </S.IconActionButton>
                  </S.ActionsGroup>
                </S.RowBetween>

                <S.ProgressTrack
                  role="progressbar"
                  aria-valuenow={Math.round(goal.progressPercent)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`Progresso da meta ${goal.name}`}
                >
                  <S.ProgressFill
                    $percent={goal.progressPercent}
                    $tone={paceMeta.tone}
                  />
                </S.ProgressTrack>

                <S.RowBetween>
                  <S.MutedText>
                    Acumulado:{" "}
                    <S.TabularValue $tone="income">
                      {formatMoney(goal.currentAmount)}
                    </S.TabularValue>
                  </S.MutedText>
                  <S.MutedText>
                    Alvo:{" "}
                    <S.TabularValue>
                      {formatMoney(goal.targetAmount)}
                    </S.TabularValue>
                  </S.MutedText>
                </S.RowBetween>

                <S.RowBetween>
                  <S.MutedText>
                    {goal.suggestedMonthlyContribution != null ? (
                      <>
                        Sugerido:{" "}
                        <S.TabularValue $tone="balance">
                          {formatMoney(goal.suggestedMonthlyContribution)}/mês
                        </S.TabularValue>
                      </>
                    ) : (
                      "Sem prazo definido"
                    )}
                  </S.MutedText>
                  <S.SecondaryButton
                    type="button"
                    onClick={() => void loadGoalDetail(goal.id)}
                  >
                    <FontAwesomeIcon icon={faEye} aria-hidden="true" />
                    {isSelected ? "Selecionada" : "Detalhes"}
                  </S.SecondaryButton>
                </S.RowBetween>
              </S.ItemCard>
            );
          })}
        </S.CardsGrid>
      )}

      {selectedGoal.data && (
        <GoalDetailPanel
          goal={selectedGoal.data}
          loading={selectedGoal.status === "loading"}
          submitting={submitting}
          onEdit={(g) => {
            setEditingGoal(g);
            setFormOpen(true);
          }}
          onDeleteGoal={handleDeleteGoal}
          onContribute={handleContribute}
          onWithdraw={handleWithdraw}
          onDeleteContribution={handleDeleteContribution}
          onClose={() => resetSelectedGoal()}
        />
      )}
    </>
  );
};

export default GoalsTab;
