import { useEffect, useMemo, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCopy,
  faPenToSquare,
  faPlus,
  faRotateRight,
  faTrashCan,
} from "@fortawesome/free-solid-svg-icons";
import usePlanning from "../../Hooks/usePlanning";
import useCategory from "../../Hooks/useCategory";
import { usePrivacy } from "../../contexts/Privacy/usePrivacy";
import { useToast } from "../../contexts/Toast/useToast";
import SkeletonCustom from "../SkeletonCustom";
import BudgetFormPanel from "./BudgetFormPanel";
import {
  ALLOCATION_BUCKET_LABELS,
  ALLOCATION_BUCKET_TONES,
  BUDGET_STATUS_META,
} from "./constants";
import {
  copyPreviousBudgets,
  createCategoryBudget,
  deleteCategoryBudget,
  updateCategoryBudget,
  type CategoryBudgetItem,
} from "../../Store/reducers/planning";
import * as S from "./styles";

const BudgetsTab = () => {
  const {
    competence,
    budgets,
    loadBudgets,
    addBudget,
    editBudget,
    removeBudget,
    copyBudgetsFromPrevious,
  } = usePlanning();
  const {
    categorias: { despesa: expenseCategories },
  } = useCategory();
  const { formatMoney } = usePrivacy();
  const { showSuccess, showError } = useToast();

  const [formOpen, setFormOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<CategoryBudgetItem | null>(
    null,
  );
  const [submitting, setSubmitting] = useState(false);
  const [confirmCopyOpen, setConfirmCopyOpen] = useState(false);
  const [overwriteCopy, setOverwriteCopy] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    void loadBudgets(competence);
  }, [competence, loadBudgets]);

  const data = budgets.data;
  const items = useMemo(() => data?.items ?? [], [data]);
  const existingCategoryIds = useMemo(
    () => new Set(items.map((i) => i.categoryId)),
    [items],
  );

  const handleOpenNew = () => {
    setEditingBudget(null);
    setFormOpen(true);
    setConfirmCopyOpen(false);
  };

  const handleOpenEdit = (item: CategoryBudgetItem) => {
    setEditingBudget(item);
    setFormOpen(true);
    setConfirmCopyOpen(false);
  };

  const handleSubmitForm = async (form: {
    categoryId: string;
    plannedAmount: number;
    warningThresholdPercent: number;
  }) => {
    setSubmitting(true);
    try {
      if (editingBudget) {
        const res = await editBudget(
          editingBudget.id,
          {
            plannedAmount: form.plannedAmount,
            warningThresholdPercent: form.warningThresholdPercent,
          },
          competence,
        );
        if (updateCategoryBudget.fulfilled.match(res)) {
          showSuccess("Orçamento atualizado com sucesso.");
          setFormOpen(false);
          setEditingBudget(null);
        } else {
          showError(
            (res.payload as string) || "Erro ao atualizar orçamento.",
          );
        }
      } else {
        const res = await addBudget({
          categoryId: form.categoryId,
          competence,
          plannedAmount: form.plannedAmount,
          warningThresholdPercent: form.warningThresholdPercent,
        });
        if (createCategoryBudget.fulfilled.match(res)) {
          showSuccess("Orçamento criado com sucesso.");
          setFormOpen(false);
        } else {
          showError((res.payload as string) || "Erro ao criar orçamento.");
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyPrevious = async (overwrite: boolean) => {
    setSubmitting(true);
    try {
      const res = await copyBudgetsFromPrevious({
        targetCompetence: competence,
        overwrite,
      });
      if (copyPreviousBudgets.fulfilled.match(res)) {
        const { copiedCount, overwrittenCount, skippedCount } = res.payload;
        showSuccess(
          `Cópia concluída: ${copiedCount} criado(s), ${overwrittenCount} atualizado(s), ${skippedCount} mantido(s).`,
        );
        setConfirmCopyOpen(false);
        setOverwriteCopy(false);
      } else {
        showError(
          (res.payload as string) || "Não foi possível copiar o mês anterior.",
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    setSubmitting(true);
    try {
      const res = await removeBudget(id, competence);
      if (deleteCategoryBudget.fulfilled.match(res)) {
        showSuccess("Orçamento excluído.");
        setConfirmDeleteId(null);
      } else {
        showError((res.payload as string) || "Erro ao excluir orçamento.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (budgets.status === "loading" && !data) {
    return (
      <S.KpiGrid>
        <SkeletonCustom altura="96px" largura="100%" />
        <SkeletonCustom altura="96px" largura="100%" />
        <SkeletonCustom altura="96px" largura="100%" />
        <SkeletonCustom altura="96px" largura="100%" />
      </S.KpiGrid>
    );
  }

  if (budgets.status === "failed" && !data) {
    return (
      <S.EmptyState>
        <p>{budgets.error ?? "Erro ao carregar orçamentos."}</p>
        <S.SecondaryButton type="button" onClick={() => void loadBudgets(competence)}>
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
          <S.KpiLabel>Total Planejado</S.KpiLabel>
          <S.KpiValue>{formatMoney(data?.totalPlanned ?? 0)}</S.KpiValue>
          <S.KpiMeta>{items.length} categoria(s) orçada(s)</S.KpiMeta>
        </S.KpiCard>
        <S.KpiCard>
          <S.KpiLabel>Total Realizado</S.KpiLabel>
          <S.KpiValue $tone={(data?.overallUsagePercent ?? 0) > 100 ? "expense" : "neutral"}>
            {formatMoney(data?.totalSpent ?? 0)}
          </S.KpiValue>
          <S.KpiMeta>
            {(data?.overallUsagePercent ?? 0).toFixed(1)}% do teto global
          </S.KpiMeta>
        </S.KpiCard>
        <S.KpiCard>
          <S.KpiLabel>Saldo Disponível</S.KpiLabel>
          <S.KpiValue $tone={(data?.totalRemaining ?? 0) < 0 ? "expense" : "income"}>
            {formatMoney(data?.totalRemaining ?? 0)}
          </S.KpiValue>
          <S.KpiMeta>Competência {competence}</S.KpiMeta>
        </S.KpiCard>
        <S.KpiCard>
          <S.KpiLabel>Alertas no Mês</S.KpiLabel>
          <S.KpiValue
            $tone={
              (data?.exceededCount ?? 0) > 0
                ? "expense"
                : (data?.warningCount ?? 0) > 0
                  ? "warning"
                  : "income"
            }
          >
            {(data?.exceededCount ?? 0) + (data?.warningCount ?? 0)}
          </S.KpiValue>
          <S.KpiMeta>
            {data?.warningCount ?? 0} atenção · {data?.exceededCount ?? 0} estourado(s)
          </S.KpiMeta>
        </S.KpiCard>
      </S.KpiGrid>

      <S.Toolbar>
        <S.CardTitle>Orçamentos por Categoria</S.CardTitle>
        <S.ActionsGroup>
          <S.SecondaryButton
            type="button"
            disabled={submitting}
            onClick={() => {
              if (items.length > 0) {
                setConfirmCopyOpen((prev) => !prev);
                setFormOpen(false);
              } else {
                void handleCopyPrevious(false);
              }
            }}
          >
            <FontAwesomeIcon icon={faCopy} aria-hidden="true" />
            Copiar mês anterior
          </S.SecondaryButton>
          <S.PrimaryButton type="button" onClick={handleOpenNew}>
            <FontAwesomeIcon icon={faPlus} aria-hidden="true" />
            Novo Orçamento
          </S.PrimaryButton>
        </S.ActionsGroup>
      </S.Toolbar>

      {confirmCopyOpen && (
        <S.ConfirmBox role="region" aria-label="Confirmar cópia do mês anterior">
          <p>
            Já existem <strong>{items.length}</strong> orçamento(s) em{" "}
            <strong>{competence}</strong>. Deseja copiar os orçamentos da
            competência anterior?
          </p>
          <S.CheckboxLabel>
            <input
              type="checkbox"
              checked={overwriteCopy}
              onChange={(e) => setOverwriteCopy(e.target.checked)}
            />
            Sobrescrever orçamentos já existentes neste mês
          </S.CheckboxLabel>
          <S.ActionsGroup>
            <S.PrimaryButton
              type="button"
              disabled={submitting}
              onClick={() => void handleCopyPrevious(overwriteCopy)}
            >
              Confirmar cópia
            </S.PrimaryButton>
            <S.SecondaryButton
              type="button"
              onClick={() => {
                setConfirmCopyOpen(false);
                setOverwriteCopy(false);
              }}
            >
              Cancelar
            </S.SecondaryButton>
          </S.ActionsGroup>
        </S.ConfirmBox>
      )}

      {formOpen && (
        <BudgetFormPanel
          competence={competence}
          expenseCategories={expenseCategories}
          existingCategoryIds={existingCategoryIds}
          editingBudget={editingBudget}
          submitting={submitting}
          onSubmit={handleSubmitForm}
          onCancel={() => {
            setFormOpen(false);
            setEditingBudget(null);
          }}
        />
      )}

      {items.length === 0 ? (
        <S.EmptyState>
          <p>
            Nenhum orçamento configurado para esta competência. Defina tetos por
            categoria ou copie o planejamento do mês anterior.
          </p>
          <S.ActionsGroup>
            <S.PrimaryButton type="button" onClick={handleOpenNew}>
              <FontAwesomeIcon icon={faPlus} aria-hidden="true" />
              Criar primeiro orçamento
            </S.PrimaryButton>
            <S.SecondaryButton
              type="button"
              disabled={submitting}
              onClick={() => void handleCopyPrevious(false)}
            >
              <FontAwesomeIcon icon={faCopy} aria-hidden="true" />
              Copiar mês anterior
            </S.SecondaryButton>
          </S.ActionsGroup>
        </S.EmptyState>
      ) : (
        <S.CardsGrid>
          {items.map((item) => {
            const meta = BUDGET_STATUS_META[item.status] ?? {
              label: "Dentro do teto",
              tone: "income" as const,
            };
            const isDeleting = confirmDeleteId === item.id;

            return (
              <S.ItemCard key={item.id}>
                <S.RowBetween>
                  <div>
                    <S.CardTitle>{item.categoryName}</S.CardTitle>
                    {item.allocationBucket && (
                      <S.Badge $tone={ALLOCATION_BUCKET_TONES[item.allocationBucket]}>
                        {ALLOCATION_BUCKET_LABELS[item.allocationBucket]}
                      </S.Badge>
                    )}
                  </div>
                  <S.ActionsGroup>
                    <S.Badge $tone={meta.tone}>{meta.label}</S.Badge>
                    <S.IconActionButton
                      type="button"
                      aria-label={`Editar orçamento de ${item.categoryName}`}
                      title="Editar orçamento"
                      onClick={() => handleOpenEdit(item)}
                    >
                      <FontAwesomeIcon icon={faPenToSquare} aria-hidden="true" />
                    </S.IconActionButton>
                    <S.IconActionButton
                      type="button"
                      $danger
                      aria-label={`Excluir orçamento de ${item.categoryName}`}
                      title="Excluir orçamento"
                      onClick={() => setConfirmDeleteId(item.id)}
                    >
                      <FontAwesomeIcon icon={faTrashCan} aria-hidden="true" />
                    </S.IconActionButton>
                  </S.ActionsGroup>
                </S.RowBetween>

                <S.ProgressTrack
                  role="progressbar"
                  aria-valuenow={Math.min(100, Math.round(item.usagePercent))}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`Uso do orçamento de ${item.categoryName}`}
                >
                  <S.ProgressFill $percent={item.usagePercent} $tone={meta.tone} />
                </S.ProgressTrack>

                <S.RowBetween>
                  <S.MutedText>
                    Realizado:{" "}
                    <S.TabularValue $tone={meta.tone}>
                      {formatMoney(item.spentAmount)}
                    </S.TabularValue>
                  </S.MutedText>
                  <S.MutedText>
                    Teto:{" "}
                    <S.TabularValue>
                      {formatMoney(item.plannedAmount)}
                    </S.TabularValue>
                  </S.MutedText>
                </S.RowBetween>

                <S.RowBetween>
                  <S.MutedText>
                    {item.remainingAmount >= 0 ? "Restante" : "Excedido"}:{" "}
                    <S.TabularValue
                      $tone={item.remainingAmount < 0 ? "expense" : "income"}
                    >
                      {formatMoney(Math.abs(item.remainingAmount))}
                    </S.TabularValue>
                  </S.MutedText>
                  <S.MutedText>
                    {item.usagePercent.toFixed(1)}% (alerta em{" "}
                    {item.warningThresholdPercent}%)
                  </S.MutedText>
                </S.RowBetween>

                {isDeleting && (
                  <S.ConfirmBox>
                    <p>
                      Confirmar exclusão do orçamento de{" "}
                      <strong>{item.categoryName}</strong>?
                    </p>
                    <S.ActionsGroup>
                      <S.DangerButton
                        type="button"
                        disabled={submitting}
                        onClick={() => void handleDelete(item.id)}
                      >
                        Excluir
                      </S.DangerButton>
                      <S.SecondaryButton
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                      >
                        Cancelar
                      </S.SecondaryButton>
                    </S.ActionsGroup>
                  </S.ConfirmBox>
                )}
              </S.ItemCard>
            );
          })}
        </S.CardsGrid>
      )}
    </>
  );
};

export default BudgetsTab;
