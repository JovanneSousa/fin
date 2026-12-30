import { useEffect, useMemo, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleExclamation,
  faCopy,
  faPenToSquare,
  faPlus,
  faRotateRight,
  faSpinner,
  faTrashCan,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import usePlanning from "../../Hooks/usePlanning";
import useCategory from "../../Hooks/useCategory";
import { usePrivacy } from "../../contexts/Privacy/usePrivacy";
import { useToast } from "../../contexts/Toast/useToast";
import SkeletonCustom from "../SkeletonCustom";
import Modal from "../ModalContainer";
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
  const [busyLabel, setBusyLabel] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [copyModalOpen, setCopyModalOpen] = useState(false);
  const [overwriteCopy, setOverwriteCopy] = useState(false);
  const [budgetToDelete, setBudgetToDelete] =
    useState<CategoryBudgetItem | null>(null);

  useEffect(() => {
    setActionError(null);
    void loadBudgets(competence);
  }, [competence, loadBudgets]);

  const data = budgets.data;
  const items = useMemo(() => data?.items ?? [], [data]);
  const existingCategoryIds = useMemo(
    () => new Set(items.map((i) => i.categoryId)),
    [items],
  );
  const isBusy = busyLabel !== null;
  const isRefreshing = budgets.status === "loading" && Boolean(data);

  const handleOpenNew = () => {
    setEditingBudget(null);
    setFormError(null);
    setActionError(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (item: CategoryBudgetItem) => {
    setEditingBudget(item);
    setFormError(null);
    setActionError(null);
    setFormOpen(true);
  };

  const handleSubmitForm = async (form: {
    categoryId: string;
    plannedAmount: number;
    warningThresholdPercent: number;
  }) => {
    setBusyLabel(
      editingBudget ? "Atualizando orçamento..." : "Criando orçamento...",
    );
    setFormError(null);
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
          showSuccess("Orçamento atualizado.");
          setFormOpen(false);
          setEditingBudget(null);
        } else {
          const msg = (res.payload as string) || "Erro ao atualizar orçamento.";
          setFormError(msg);
          showError(msg);
        }
      } else {
        const res = await addBudget({
          categoryId: form.categoryId,
          competence,
          plannedAmount: form.plannedAmount,
          warningThresholdPercent: form.warningThresholdPercent,
        });
        if (createCategoryBudget.fulfilled.match(res)) {
          showSuccess("Orçamento criado.");
          setFormOpen(false);
        } else {
          const msg = (res.payload as string) || "Erro ao criar orçamento.";
          setFormError(msg);
          showError(msg);
        }
      }
    } finally {
      setBusyLabel(null);
    }
  };

  const handleCopyPrevious = async (overwrite: boolean) => {
    setBusyLabel("Copiando mês anterior...");
    setActionError(null);
    try {
      const res = await copyBudgetsFromPrevious({
        targetCompetence: competence,
        overwrite,
      });
      if (copyPreviousBudgets.fulfilled.match(res)) {
        const { copiedCount, overwrittenCount, skippedCount } = res.payload;
        showSuccess(
          `${copiedCount} criado(s), ${overwrittenCount} atualizado(s), ${skippedCount} mantido(s).`,
        );
        setCopyModalOpen(false);
        setOverwriteCopy(false);
      } else {
        const msg =
          (res.payload as string) || "Não foi possível copiar o mês anterior.";
        setActionError(msg);
        showError(msg);
      }
    } finally {
      setBusyLabel(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!budgetToDelete) return;
    setBusyLabel("Excluindo orçamento...");
    setActionError(null);
    try {
      const res = await removeBudget(budgetToDelete.id, competence);
      if (deleteCategoryBudget.fulfilled.match(res)) {
        showSuccess("Orçamento excluído.");
        setBudgetToDelete(null);
      } else {
        const msg = (res.payload as string) || "Erro ao excluir orçamento.";
        setActionError(msg);
        showError(msg);
      }
    } finally {
      setBusyLabel(null);
    }
  };

  if (budgets.status === "loading" && !data) {
    return (
      <>
        <S.KpiGrid>
          <SkeletonCustom altura="92px" largura="100%" />
          <SkeletonCustom altura="92px" largura="100%" />
          <SkeletonCustom altura="92px" largura="100%" />
          <SkeletonCustom altura="92px" largura="100%" />
        </S.KpiGrid>
        <S.CardsGrid>
          <SkeletonCustom altura="176px" largura="100%" />
          <SkeletonCustom altura="176px" largura="100%" />
          <SkeletonCustom altura="176px" largura="100%" />
        </S.CardsGrid>
      </>
    );
  }

  if (budgets.status === "failed" && !data) {
    return (
      <S.EmptyState role="alert">
        <p>{budgets.error ?? "Erro ao carregar orçamentos."}</p>
        <S.SecondaryButton
          type="button"
          onClick={() => void loadBudgets(competence)}
        >
          <FontAwesomeIcon icon={faRotateRight} aria-hidden="true" />
          Tentar novamente
        </S.SecondaryButton>
      </S.EmptyState>
    );
  }

  return (
    <S.LockerRegion aria-busy={isBusy || isRefreshing}>
      {(isRefreshing || (isBusy && !formOpen)) && (
        <S.LockerOverlay role="status" aria-live="polite">
          <S.LockerPill>
            <FontAwesomeIcon icon={faSpinner} spin aria-hidden="true" />
            {busyLabel ?? "Atualizando orçamentos..."}
          </S.LockerPill>
        </S.LockerOverlay>
      )}

      <S.KpiGrid>
        <S.KpiCard>
          <S.KpiLabel>Total Planejado</S.KpiLabel>
          <S.KpiValue>{formatMoney(data?.totalPlanned ?? 0)}</S.KpiValue>
          <S.KpiMeta>{items.length} categoria(s)</S.KpiMeta>
        </S.KpiCard>
        <S.KpiCard>
          <S.KpiLabel>Total Realizado</S.KpiLabel>
          <S.KpiValue
            $tone={
              (data?.overallUsagePercent ?? 0) > 100 ? "expense" : "neutral"
            }
          >
            {formatMoney(data?.totalSpent ?? 0)}
          </S.KpiValue>
          <S.KpiMeta>{(data?.overallUsagePercent ?? 0).toFixed(1)}%</S.KpiMeta>
        </S.KpiCard>
        <S.KpiCard>
          <S.KpiLabel>Disponível</S.KpiLabel>
          <S.KpiValue
            $tone={(data?.totalRemaining ?? 0) < 0 ? "expense" : "income"}
          >
            {formatMoney(data?.totalRemaining ?? 0)}
          </S.KpiValue>
          <S.KpiMeta>
            {(data?.totalRemaining ?? 0) < 0 ? "Acima do teto" : "Saldo livre"}
          </S.KpiMeta>
        </S.KpiCard>
        <S.KpiCard>
          <S.KpiLabel>Alertas</S.KpiLabel>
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
            {data?.warningCount ?? 0} atenção · {data?.exceededCount ?? 0}{" "}
            estourado(s)
          </S.KpiMeta>
        </S.KpiCard>
      </S.KpiGrid>

      <S.Toolbar>
        <S.CardTitle>Categorias Orçadas</S.CardTitle>
        <S.ToolbarActions>
          <S.SecondaryButton
            type="button"
            disabled={isBusy}
            onClick={() => {
              setActionError(null);
              if (items.length > 0) {
                setCopyModalOpen(true);
              } else {
                void handleCopyPrevious(false);
              }
            }}
          >
            <FontAwesomeIcon icon={faCopy} aria-hidden="true" />
            Copiar mês anterior
          </S.SecondaryButton>
          <S.PrimaryButton
            type="button"
            disabled={isBusy}
            onClick={handleOpenNew}
          >
            <FontAwesomeIcon icon={faPlus} aria-hidden="true" />
            Novo Orçamento
          </S.PrimaryButton>
        </S.ToolbarActions>
      </S.Toolbar>

      {(actionError || (budgets.status === "failed" && budgets.error)) && (
        <S.Banner $tone="expense" role="alert">
          <span>
            <FontAwesomeIcon icon={faCircleExclamation} aria-hidden="true" />{" "}
            {actionError ?? budgets.error}
          </span>
          <S.IconActionButton
            type="button"
            aria-label="Fechar aviso de erro"
            title="Fechar"
            onClick={() => setActionError(null)}
          >
            <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
          </S.IconActionButton>
        </S.Banner>
      )}

      {formOpen && (
        <BudgetFormPanel
          expenseCategories={expenseCategories}
          existingCategoryIds={existingCategoryIds}
          editingBudget={editingBudget}
          submitting={isBusy}
          apiError={formError}
          onSubmit={handleSubmitForm}
          onCancel={() => {
            setFormOpen(false);
            setEditingBudget(null);
            setFormError(null);
          }}
        />
      )}

      {items.length === 0 ? (
        <S.EmptyState>
          <p>Nenhum orçamento cadastrado neste mês.</p>
          <S.ActionsGroup>
            <S.PrimaryButton
              type="button"
              disabled={isBusy}
              onClick={handleOpenNew}
            >
              <FontAwesomeIcon icon={faPlus} aria-hidden="true" />
              Novo Orçamento
            </S.PrimaryButton>
            <S.SecondaryButton
              type="button"
              disabled={isBusy}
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

            return (
              <S.ItemCard key={item.id}>
                <S.CardTopRow>
                  <S.CardIdentity>
                    <S.TruncatedTitle title={item.categoryName}>
                      {item.categoryName}
                    </S.TruncatedTitle>
                    <S.CardSubSlot>
                      {item.allocationBucket ? (
                        <S.Badge
                          $tone={ALLOCATION_BUCKET_TONES[item.allocationBucket]}
                        >
                          {ALLOCATION_BUCKET_LABELS[item.allocationBucket]}
                        </S.Badge>
                      ) : (
                        <S.MutedText>Sem balde</S.MutedText>
                      )}
                    </S.CardSubSlot>
                  </S.CardIdentity>

                  <S.ActionsGroup>
                    <S.IconActionButton
                      type="button"
                      disabled={isBusy}
                      aria-label={`Editar orçamento de ${item.categoryName}`}
                      title="Editar"
                      onClick={() => handleOpenEdit(item)}
                    >
                      <FontAwesomeIcon icon={faPenToSquare} aria-hidden="true" />
                    </S.IconActionButton>
                    <S.IconActionButton
                      type="button"
                      $danger
                      disabled={isBusy}
                      aria-label={`Excluir orçamento de ${item.categoryName}`}
                      title="Excluir"
                      onClick={() => setBudgetToDelete(item)}
                    >
                      <FontAwesomeIcon icon={faTrashCan} aria-hidden="true" />
                    </S.IconActionButton>
                  </S.ActionsGroup>
                </S.CardTopRow>

                <S.CardHeroRow>
                  <S.HeroAmount $tone={meta.tone}>
                    {formatMoney(item.spentAmount)}
                  </S.HeroAmount>
                  <S.MutedText>
                    de{" "}
                    <S.TabularValue>
                      {formatMoney(item.plannedAmount)}
                    </S.TabularValue>
                  </S.MutedText>
                </S.CardHeroRow>

                <S.ProgressRow>
                  <S.ProgressTrack
                    role="progressbar"
                    aria-valuenow={Math.min(100, Math.round(item.usagePercent))}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`Uso do orçamento de ${item.categoryName}`}
                  >
                    <S.ProgressFill
                      $percent={item.usagePercent}
                      $tone={meta.tone}
                    />
                  </S.ProgressTrack>
                  <S.PercentLabel $tone={meta.tone}>
                    {item.usagePercent.toFixed(0)}%
                  </S.PercentLabel>
                </S.ProgressRow>

                <S.CardFooterRow>
                  <S.MutedText>
                    {item.remainingAmount >= 0 ? "Restante" : "Excedido"}{" "}
                    <S.TabularValue
                      $tone={item.remainingAmount < 0 ? "expense" : "income"}
                    >
                      {formatMoney(Math.abs(item.remainingAmount))}
                    </S.TabularValue>
                  </S.MutedText>
                  <S.Badge $tone={meta.tone}>{meta.label}</S.Badge>
                </S.CardFooterRow>
              </S.ItemCard>
            );
          })}
        </S.CardsGrid>
      )}

      <Modal
        isOpen={copyModalOpen}
        onClose={() => {
          if (!isBusy) {
            setCopyModalOpen(false);
            setOverwriteCopy(false);
          }
        }}
        title="Copiar mês anterior"
        maxWidth="440px"
      >
        <S.ModalConfirmBody>
          <p>
            Copiar os orçamentos da competência anterior para{" "}
            <strong>{competence}</strong>?
          </p>
          <S.CheckboxLabel>
            <input
              type="checkbox"
              checked={overwriteCopy}
              disabled={isBusy}
              onChange={(e) => setOverwriteCopy(e.target.checked)}
            />
            Sobrescrever orçamentos existentes
          </S.CheckboxLabel>
          <S.ModalFooterActions>
            <S.SecondaryButton
              type="button"
              disabled={isBusy}
              onClick={() => {
                setCopyModalOpen(false);
                setOverwriteCopy(false);
              }}
            >
              Cancelar
            </S.SecondaryButton>
            <S.PrimaryButton
              type="button"
              disabled={isBusy}
              onClick={() => void handleCopyPrevious(overwriteCopy)}
            >
              {isBusy && (
                <FontAwesomeIcon icon={faSpinner} spin aria-hidden="true" />
              )}
              Confirmar
            </S.PrimaryButton>
          </S.ModalFooterActions>
        </S.ModalConfirmBody>
      </Modal>

      <Modal
        isOpen={budgetToDelete !== null}
        onClose={() => {
          if (!isBusy) setBudgetToDelete(null);
        }}
        title="Excluir orçamento"
        maxWidth="420px"
      >
        <S.ModalConfirmBody>
          <p>
            Excluir o orçamento de{" "}
            <strong>{budgetToDelete?.categoryName}</strong>?
          </p>
          <S.ModalFooterActions>
            <S.SecondaryButton
              type="button"
              disabled={isBusy}
              onClick={() => setBudgetToDelete(null)}
            >
              Cancelar
            </S.SecondaryButton>
            <S.DangerButton
              type="button"
              disabled={isBusy}
              onClick={() => void handleConfirmDelete()}
            >
              {isBusy && (
                <FontAwesomeIcon icon={faSpinner} spin aria-hidden="true" />
              )}
              Excluir
            </S.DangerButton>
          </S.ModalFooterActions>
        </S.ModalConfirmBody>
      </Modal>
    </S.LockerRegion>
  );
};

export default BudgetsTab;
