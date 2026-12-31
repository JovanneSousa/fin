import { useState, type FormEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheck,
  faCircleExclamation,
  faSpinner,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import type { Category } from "../../Store/reducers/categories";
import type { CategoryBudgetItem } from "../../Store/reducers/planning";
import LoadingLocker from "./LoadingLocker";
import * as S from "./styles";

interface BudgetFormPanelProps {
  expenseCategories: Category[];
  existingCategoryIds: Set<string>;
  editingBudget: CategoryBudgetItem | null;
  submitting: boolean;
  apiError?: string | null;
  onSubmit: (data: {
    categoryId: string;
    plannedAmount: number;
    warningThresholdPercent: number;
  }) => Promise<void>;
  onCancel: () => void;
}

const BudgetFormPanel = ({
  expenseCategories,
  existingCategoryIds,
  editingBudget,
  submitting,
  apiError,
  onSubmit,
  onCancel,
}: BudgetFormPanelProps) => {
  const availableCategories = editingBudget
    ? expenseCategories
    : expenseCategories.filter((c) => !existingCategoryIds.has(c.id));

  const [categoryId, setCategoryId] = useState(
    editingBudget?.categoryId ?? availableCategories[0]?.id ?? "",
  );
  const effectiveCategoryId =
    editingBudget?.categoryId ??
    (categoryId && availableCategories.some((c) => c.id === categoryId)
      ? categoryId
      : (availableCategories[0]?.id ?? ""));
  const [plannedAmount, setPlannedAmount] = useState(
    editingBudget ? String(editingBudget.plannedAmount) : "",
  );
  const [warningThreshold, setWarningThreshold] = useState(
    editingBudget ? String(editingBudget.warningThresholdPercent) : "80",
  );
  const [error, setError] = useState<string | null>(null);
  const [invalidField, setInvalidField] = useState<
    "category" | "amount" | "threshold" | null
  >(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInvalidField(null);

    const parsedAmount = Number(plannedAmount.replace(",", "."));
    const parsedThreshold = Number(warningThreshold.replace(",", "."));

    if (!editingBudget && !effectiveCategoryId) {
      setInvalidField("category");
      setError("Selecione uma categoria.");
      return;
    }

    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setInvalidField("amount");
      setError("Informe um valor maior que zero.");
      return;
    }

    if (
      !Number.isFinite(parsedThreshold) ||
      parsedThreshold <= 0 ||
      parsedThreshold > 100
    ) {
      setInvalidField("threshold");
      setError("Alerta deve estar entre 1% e 100%.");
      return;
    }

    await onSubmit({
      categoryId: editingBudget ? editingBudget.categoryId : effectiveCategoryId,
      plannedAmount: parsedAmount,
      warningThresholdPercent: parsedThreshold,
    });
  };

  const displayError = error ?? apiError;

  return (
    <S.FormPanel
      onSubmit={handleSubmit}
      noValidate
      aria-busy={submitting}
      aria-label={editingBudget ? "Editar orçamento" : "Novo orçamento"}
    >
      <LoadingLocker visible={submitting} label="Salvando orçamento..." />

      <S.CardHeader>
        <S.CardTitle>
          {editingBudget ? editingBudget.categoryName : "Novo Orçamento"}
        </S.CardTitle>
        <S.IconActionButton
          type="button"
          aria-label="Fechar formulário"
          title="Fechar"
          disabled={submitting}
          onClick={onCancel}
        >
          <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
        </S.IconActionButton>
      </S.CardHeader>

      <S.FormGrid>
        {!editingBudget && (
          <S.Field>
            <label htmlFor="budget-category">Categoria</label>
            <select
              id="budget-category"
              value={effectiveCategoryId}
              aria-invalid={invalidField === "category"}
              onChange={(e) => {
                setCategoryId(e.target.value);
                if (invalidField === "category") setInvalidField(null);
              }}
              disabled={submitting || availableCategories.length === 0}
            >
              {availableCategories.length === 0 ? (
                <option value="">Sem categorias disponíveis</option>
              ) : (
                availableCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))
              )}
            </select>
          </S.Field>
        )}

        <S.Field>
          <label htmlFor="budget-planned">Teto mensal (R$)</label>
          <input
            id="budget-planned"
            type="number"
            step="0.01"
            min="0.01"
            placeholder="0,00"
            value={plannedAmount}
            disabled={submitting}
            aria-invalid={invalidField === "amount"}
            onChange={(e) => {
              setPlannedAmount(e.target.value);
              if (invalidField === "amount") setInvalidField(null);
            }}
          />
        </S.Field>

        <S.Field>
          <label htmlFor="budget-threshold">Alerta (%)</label>
          <input
            id="budget-threshold"
            type="number"
            step="1"
            min="1"
            max="100"
            value={warningThreshold}
            disabled={submitting}
            aria-invalid={invalidField === "threshold"}
            onChange={(e) => {
              setWarningThreshold(e.target.value);
              if (invalidField === "threshold") setInvalidField(null);
            }}
          />
        </S.Field>
      </S.FormGrid>

      {displayError && (
        <S.Banner $tone="expense" role="alert">
          <span>
            <FontAwesomeIcon icon={faCircleExclamation} aria-hidden="true" />{" "}
            {displayError}
          </span>
        </S.Banner>
      )}

      <S.ActionsGroup>
        <S.PrimaryButton
          type="submit"
          disabled={
            submitting || (!editingBudget && availableCategories.length === 0)
          }
        >
          <FontAwesomeIcon
            icon={submitting ? faSpinner : faCheck}
            spin={submitting}
            aria-hidden="true"
          />
          {submitting
            ? "Salvando..."
            : editingBudget
              ? "Salvar"
              : "Criar orçamento"}
        </S.PrimaryButton>
        <S.SecondaryButton
          type="button"
          disabled={submitting}
          onClick={onCancel}
        >
          Cancelar
        </S.SecondaryButton>
      </S.ActionsGroup>
    </S.FormPanel>
  );
};

export default BudgetFormPanel;
