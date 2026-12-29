import { useState, type FormEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faXmark } from "@fortawesome/free-solid-svg-icons";
import type { Category } from "../../Store/reducers/categories";
import type { CategoryBudgetItem } from "../../Store/reducers/planning";
import * as P from "./styles";

interface BudgetFormPanelProps {
  competence: string;
  expenseCategories: Category[];
  existingCategoryIds: Set<string>;
  editingBudget: CategoryBudgetItem | null;
  submitting: boolean;
  onSubmit: (data: {
    categoryId: string;
    plannedAmount: number;
    warningThresholdPercent: number;
  }) => Promise<void>;
  onCancel: () => void;
}

const BudgetFormPanel = ({
  competence,
  expenseCategories,
  existingCategoryIds,
  editingBudget,
  submitting,
  onSubmit,
  onCancel,
}: BudgetFormPanelProps) => {
  const availableCategories = editingBudget
    ? expenseCategories
    : expenseCategories.filter((c) => !existingCategoryIds.has(c.id));

  const [categoryId, setCategoryId] = useState(
    editingBudget?.categoryId ?? availableCategories[0]?.id ?? "",
  );
  const [plannedAmount, setPlannedAmount] = useState(
    editingBudget ? String(editingBudget.plannedAmount) : "",
  );
  const [warningThreshold, setWarningThreshold] = useState(
    editingBudget ? String(editingBudget.warningThresholdPercent) : "80",
  );
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsedAmount = Number(plannedAmount.replace(",", "."));
    const parsedThreshold = Number(warningThreshold.replace(",", "."));

    if (!editingBudget && !categoryId) {
      setError("Selecione uma categoria de despesa.");
      return;
    }

    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError("Informe um valor planejado maior que zero.");
      return;
    }

    if (
      !Number.isFinite(parsedThreshold) ||
      parsedThreshold <= 0 ||
      parsedThreshold > 100
    ) {
      setError("O limiar de alerta deve estar entre 1% e 100%.");
      return;
    }

    await onSubmit({
      categoryId: editingBudget ? editingBudget.categoryId : categoryId,
      plannedAmount: parsedAmount,
      warningThresholdPercent: parsedThreshold,
    });
  };

  return (
    <P.FormPanel
      onSubmit={handleSubmit}
      aria-label={editingBudget ? "Editar orçamento" : "Novo orçamento"}
    >
      <P.CardHeader>
        <P.CardTitle>
          {editingBudget
            ? `Editar orçamento — ${editingBudget.categoryName}`
            : `Novo orçamento (${competence})`}
        </P.CardTitle>
        <P.IconActionButton
          type="button"
          aria-label="Fechar formulário"
          title="Fechar"
          onClick={onCancel}
        >
          <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
        </P.IconActionButton>
      </P.CardHeader>

      <P.FormGrid>
        {!editingBudget && (
          <P.Field>
            <label htmlFor="budget-category">Categoria de despesa</label>
            <select
              id="budget-category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              disabled={availableCategories.length === 0}
            >
              {availableCategories.length === 0 ? (
                <option value="">Todas as categorias já possuem orçamento</option>
              ) : (
                availableCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))
              )}
            </select>
          </P.Field>
        )}

        <P.Field>
          <label htmlFor="budget-planned">Valor planejado (R$)</label>
          <input
            id="budget-planned"
            type="number"
            step="0.01"
            min="0.01"
            placeholder="0,00"
            value={plannedAmount}
            onChange={(e) => setPlannedAmount(e.target.value)}
            required
          />
        </P.Field>

        <P.Field>
          <label htmlFor="budget-threshold">Alerta de atenção (%)</label>
          <input
            id="budget-threshold"
            type="number"
            step="1"
            min="1"
            max="100"
            value={warningThreshold}
            onChange={(e) => setWarningThreshold(e.target.value)}
            required
          />
        </P.Field>
      </P.FormGrid>

      {error && <P.FieldError role="alert">{error}</P.FieldError>}

      <P.ActionsGroup>
        <P.PrimaryButton
          type="submit"
          disabled={submitting || (!editingBudget && availableCategories.length === 0)}
        >
          <FontAwesomeIcon icon={faCheck} aria-hidden="true" />
          {editingBudget ? "Salvar alterações" : "Salvar orçamento"}
        </P.PrimaryButton>
        <P.SecondaryButton type="button" onClick={onCancel}>
          Cancelar
        </P.SecondaryButton>
      </P.ActionsGroup>
    </P.FormPanel>
  );
};

export default BudgetFormPanel;
