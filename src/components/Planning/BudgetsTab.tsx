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
import * as P from "./styles";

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
      <P.KpiGrid>
        <SkeletonCustom altura="96px" largura="100%" />
        <SkeletonCustom altura="96px" largura="100%" />
        <SkeletonCustom altura="96px" largura="100%" />
        <SkeletonCustom altura="96px" largura="100%" />
      </P.KpiGrid>
    );
  }

  if (budgets.status === "failed" && !data) {
    return (
      <P.EmptyState>
        <p>{budgets.error ?? "Erro ao carregar orçamentos."}</p>
        <P.SecondaryButton type="button" onClick={() => void loadBudgets(competence)}>
          <FontAwesomeIcon icon={faRotateRight} aria-hidden="true" />
          Tentar novamente
        </P.SecondaryButton>
      </P.EmptyState>
    );
  }

  return (
    <>
      <P.KpiGrid>
        <P.KpiCard>
          <P.KpiLabel>Total Planejado</P.KpiLabel>
          <P.KpiValue>{formatMoney(data?.totalPlanned ?? 0)}</P.KpiValue>
          <P.KpiMeta>{items.length} categoria(s) orçada(s)</P.KpiMeta>
        </P.KpiCard>
        <P.KpiCard>
          <P.KpiLabel>Total Realizado</P.KpiLabel>
          <P.KpiValue $tone={(data?.overallUsagePercent ?? 0) > 100 ? "expense" : "neutral"}>
            {formatMoney(data?.totalSpent ?? 0)}
          </P.KpiValue>
          <P.KpiMeta>
            {(data?.overallUsagePercent ?? 0).toFixed(1)}% do teto global
          </P.KpiMeta>
        </P.KpiCard>
        <P.KpiCard>
          <P.KpiLabel>Saldo Disponível</P.KpiLabel>
          <P.KpiValue $tone={(data?.totalRemaining ?? 0) < 0 ? "expense" : "income"}>
            {formatMoney(data?.totalRemaining ?? 0)}
          </P.KpiValue>
          <P.KpiMeta>Competência {competence}</P.KpiMeta>
        </P.KpiCard>
        <P.KpiCard>
          <P.KpiLabel>Alertas no Mês</P.KpiLabel>
          <P.KpiValue
            $tone={
              (data?.exceededCount ?? 0) > 0
                ? "expense"
                : (data?.warningCount ?? 0) > 0
                  ? "warning"
                  : "income"
            }
          >
            {(data?.exceededCount ?? 0) + (data?.warningCount ?? 0)}
          </P.KpiValue>
          <P.KpiMeta>
            {data?.warningCount ?? 0} atenção · {data?.exceededCount ?? 0} estourado(s)
          </P.KpiMeta>
        </P.KpiCard>
      </P.KpiGrid>

      <P.Toolbar>
        <P.CardTitle>Orçamentos por Categoria</P.CardTitle>
        <P.ActionsGroup>
          <P.SecondaryButton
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
          </P.SecondaryButton>
          <P.PrimaryButton type="button" onClick={handleOpenNew}>
            <FontAwesomeIcon icon={faPlus} aria-hidden="true" />
            Novo Orçamento
          </P.PrimaryButton>
        </P.ActionsGroup>
      </P.Toolbar>

      {confirmCopyOpen && (
        <P.ConfirmBox role="region" aria-label="Confirmar cópia do mês anterior">
          <p>
            Já existem <strong>{items.length}</strong> orçamento(s) em{" "}
            <strong>{competence}</strong>. Deseja copiar os orçamentos da
            competência anterior?
          </p>
          <P.CheckboxLabel>
            <input
              type="checkbox"
              checked={overwriteCopy}
              onChange={(e) => setOverwriteCopy(e.target.checked)}
            />
            Sobrescrever orçamentos já existentes neste mês
          </P.CheckboxLabel>
          <P.ActionsGroup>
            <P.PrimaryButton
              type="button"
              disabled={submitting}
              onClick={() => void handleCopyPrevious(overwriteCopy)}
            >
              Confirmar cópia
            </P.PrimaryButton>
            <P.SecondaryButton
              type="button"
              onClick={() => {
                setConfirmCopyOpen(false);
                setOverwriteCopy(false);
              }}
            >
              Cancelar
            </P.SecondaryButton>
          </P.ActionsGroup>
        </P.ConfirmBox>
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
        <P.EmptyState>
          <p>
            Nenhum orçamento configurado para esta competência. Defina tetos por
            categoria ou copie o planejamento do mês anterior.
          </p>
          <P.ActionsGroup>
            <P.PrimaryButton type="button" onClick={handleOpenNew}>
              <FontAwesomeIcon icon={faPlus} aria-hidden="true" />
              Criar primeiro orçamento
            </P.PrimaryButton>
            <P.SecondaryButton
              type="button"
              disabled={submitting}
              onClick={() => void handleCopyPrevious(false)}
            >
              <FontAwesomeIcon icon={faCopy} aria-hidden="true" />
              Copiar mês anterior
            </P.SecondaryButton>
          </P.ActionsGroup>
        </P.EmptyState>
      ) : (
        <P.CardsGrid>
          {items.map((item) => {
            const meta = BUDGET_STATUS_META[item.status] ?? {
              label: "Dentro do teto",
              tone: "income" as const,
            };
            const isDeleting = confirmDeleteId === item.id;

            return (
              <P.ItemCard key={item.id}>
                <P.RowBetween>
                  <div>
                    <P.CardTitle>{item.categoryName}</P.CardTitle>
                    {item.allocationBucket && (
                      <P.Badge $tone={ALLOCATION_BUCKET_TONES[item.allocationBucket]}>
                        {ALLOCATION_BUCKET_LABELS[item.allocationBucket]}
                      </P.Badge>
                    )}
                  </div>
                  <P.ActionsGroup>
                    <P.Badge $tone={meta.tone}>{meta.label}</P.Badge>
                    <P.IconActionButton
                      type="button"
                      aria-label={`Editar orçamento de ${item.categoryName}`}
                      title="Editar orçamento"
                      onClick={() => handleOpenEdit(item)}
                    >
                      <FontAwesomeIcon icon={faPenToSquare} aria-hidden="true" />
                    </P.IconActionButton>
                    <P.IconActionButton
                      type="button"
                      $danger
                      aria-label={`Excluir orçamento de ${item.categoryName}`}
                      title="Excluir orçamento"
                      onClick={() => setConfirmDeleteId(item.id)}
                    >
                      <FontAwesomeIcon icon={faTrashCan} aria-hidden="true" />
                    </P.IconActionButton>
                  </P.ActionsGroup>
                </P.RowBetween>

                <P.ProgressTrack
                  role="progressbar"
                  aria-valuenow={Math.min(100, Math.round(item.usagePercent))}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`Uso do orçamento de ${item.categoryName}`}
                >
                  <P.ProgressFill $percent={item.usagePercent} $tone={meta.tone} />
                </P.ProgressTrack>

                <P.RowBetween>
                  <P.MutedText>
                    Realizado:{" "}
                    <P.TabularValue $tone={meta.tone}>
                      {formatMoney(item.spentAmount)}
                    </P.TabularValue>
                  </P.MutedText>
                  <P.MutedText>
                    Teto:{" "}
                    <P.TabularValue>
                      {formatMoney(item.plannedAmount)}
                    </P.TabularValue>
                  </P.MutedText>
                </P.RowBetween>

                <P.RowBetween>
                  <P.MutedText>
                    {item.remainingAmount >= 0 ? "Restante" : "Excedido"}:{" "}
                    <P.TabularValue
                      $tone={item.remainingAmount < 0 ? "expense" : "income"}
                    >
                      {formatMoney(Math.abs(item.remainingAmount))}
                    </P.TabularValue>
                  </P.MutedText>
                  <P.MutedText>
                    {item.usagePercent.toFixed(1)}% (alerta em{" "}
                    {item.warningThresholdPercent}%)
                  </P.MutedText>
                </P.RowBetween>

                {isDeleting && (
                  <P.ConfirmBox>
                    <p>
                      Confirmar exclusão do orçamento de{" "}
                      <strong>{item.categoryName}</strong>?
                    </p>
                    <P.ActionsGroup>
                      <P.DangerButton
                        type="button"
                        disabled={submitting}
                        onClick={() => void handleDelete(item.id)}
                      >
                        Excluir
                      </P.DangerButton>
                      <P.SecondaryButton
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                      >
                        Cancelar
                      </P.SecondaryButton>
                    </P.ActionsGroup>
                  </P.ConfirmBox>
                )}
              </P.ItemCard>
            );
          })}
        </P.CardsGrid>
      )}
    </>
  );
};

export default BudgetsTab;
