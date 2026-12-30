import { useState, type FormEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheck,
  faCircleExclamation,
  faSpinner,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import type { AllocationRuleData } from "../../Store/reducers/planning";
import * as S from "./styles";

interface AllocationRuleFormPanelProps {
  rule: AllocationRuleData;
  submitting: boolean;
  apiError?: string | null;
  onSubmit: (payload: {
    essentialPercent: number;
    wantPercent: number;
    savingsPercent: number;
    monthlyIncomeTarget: number | null;
  }) => Promise<void>;
  onCancel: () => void;
}

const AllocationRuleFormPanel = ({
  rule,
  submitting,
  apiError,
  onSubmit,
  onCancel,
}: AllocationRuleFormPanelProps) => {
  const [essential, setEssential] = useState(String(rule.essentialPercent));
  const [want, setWant] = useState(String(rule.wantPercent));
  const [savings, setSavings] = useState(String(rule.savingsPercent));
  const [incomeTarget, setIncomeTarget] = useState(
    rule.monthlyIncomeTarget != null ? String(rule.monthlyIncomeTarget) : "",
  );
  const [error, setError] = useState<string | null>(null);

  const eVal = Number(essential.replace(",", ".")) || 0;
  const wVal = Number(want.replace(",", ".")) || 0;
  const sVal = Number(savings.replace(",", ".")) || 0;
  const sum = Math.round((eVal + wVal + sVal) * 100) / 100;
  const sumValid = sum === 100;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (eVal < 0 || wVal < 0 || sVal < 0) {
      setError("Percentuais não podem ser negativos.");
      return;
    }

    if (!sumValid) {
      setError(`A soma deve ser 100% (atual: ${sum}%).`);
      return;
    }

    const parsedTarget =
      incomeTarget.trim() === ""
        ? null
        : Number(incomeTarget.replace(",", "."));
    if (
      parsedTarget !== null &&
      (!Number.isFinite(parsedTarget) || parsedTarget < 0)
    ) {
      setError("Renda estimada deve ser maior ou igual a zero.");
      return;
    }

    await onSubmit({
      essentialPercent: eVal,
      wantPercent: wVal,
      savingsPercent: sVal,
      monthlyIncomeTarget: parsedTarget,
    });
  };

  const displayError = error ?? apiError;

  return (
    <S.FormPanel
      onSubmit={handleSubmit}
      aria-busy={submitting}
      aria-label="Configurar regra de alocação"
    >
      {submitting && (
        <S.LockerOverlay role="status" aria-live="polite">
          <S.LockerPill>
            <FontAwesomeIcon icon={faSpinner} spin aria-hidden="true" />
            Salvando regra...
          </S.LockerPill>
        </S.LockerOverlay>
      )}

      <S.CardHeader>
        <S.CardTitle>Configurar Regra</S.CardTitle>
        <S.IconActionButton
          type="button"
          aria-label="Fechar configuração da regra"
          title="Fechar"
          disabled={submitting}
          onClick={onCancel}
        >
          <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
        </S.IconActionButton>
      </S.CardHeader>

      <S.FormGrid>
        <S.Field>
          <label htmlFor="rule-essential">Essenciais (%)</label>
          <input
            id="rule-essential"
            type="number"
            step="0.5"
            min="0"
            max="100"
            value={essential}
            disabled={submitting}
            onChange={(e) => setEssential(e.target.value)}
            required
          />
        </S.Field>

        <S.Field>
          <label htmlFor="rule-want">Desejos (%)</label>
          <input
            id="rule-want"
            type="number"
            step="0.5"
            min="0"
            max="100"
            value={want}
            disabled={submitting}
            onChange={(e) => setWant(e.target.value)}
            required
          />
        </S.Field>

        <S.Field>
          <label htmlFor="rule-savings">Poupança (%)</label>
          <input
            id="rule-savings"
            type="number"
            step="0.5"
            min="0"
            max="100"
            value={savings}
            disabled={submitting}
            onChange={(e) => setSavings(e.target.value)}
            required
          />
        </S.Field>

        <S.Field>
          <label htmlFor="rule-income-target">Renda estimada (R$)</label>
          <input
            id="rule-income-target"
            type="number"
            step="0.01"
            min="0"
            placeholder="Opcional"
            value={incomeTarget}
            disabled={submitting}
            onChange={(e) => setIncomeTarget(e.target.value)}
          />
        </S.Field>
      </S.FormGrid>

      <S.RowBetween>
        <S.Badge $tone={sumValid ? "income" : "expense"}>
          Total: {sum.toFixed(1)}% {sumValid ? "· OK" : "· precisa somar 100%"}
        </S.Badge>
      </S.RowBetween>

      {displayError && (
        <S.Banner $tone="expense" role="alert">
          <span>
            <FontAwesomeIcon icon={faCircleExclamation} aria-hidden="true" />{" "}
            {displayError}
          </span>
        </S.Banner>
      )}

      <S.ActionsGroup>
        <S.PrimaryButton type="submit" disabled={submitting || !sumValid}>
          <FontAwesomeIcon
            icon={submitting ? faSpinner : faCheck}
            spin={submitting}
            aria-hidden="true"
          />
          {submitting ? "Salvando..." : "Salvar regra"}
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

export default AllocationRuleFormPanel;
