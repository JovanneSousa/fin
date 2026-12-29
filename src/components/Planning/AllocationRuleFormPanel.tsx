import { useState, type FormEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faXmark } from "@fortawesome/free-solid-svg-icons";
import type { AllocationRuleData } from "../../Store/reducers/planning";
import * as P from "./styles";

interface AllocationRuleFormPanelProps {
  rule: AllocationRuleData;
  submitting: boolean;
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
      setError("Os percentuais não podem ser negativos.");
      return;
    }

    if (!sumValid) {
      setError(`A soma dos percentuais deve ser 100% (atual: ${sum}%).`);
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
      setError("A renda mensal estimada deve ser maior ou igual a zero.");
      return;
    }

    await onSubmit({
      essentialPercent: eVal,
      wantPercent: wVal,
      savingsPercent: sVal,
      monthlyIncomeTarget: parsedTarget,
    });
  };

  return (
    <P.FormPanel onSubmit={handleSubmit} aria-label="Configurar regra de alocação">
      <P.CardHeader>
        <P.CardTitle>Configurar Regra de Alocação (50/30/20 ou Livre)</P.CardTitle>
        <P.IconActionButton
          type="button"
          aria-label="Fechar configuração da regra"
          title="Fechar"
          onClick={onCancel}
        >
          <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
        </P.IconActionButton>
      </P.CardHeader>

      <P.FormGrid>
        <P.Field>
          <label htmlFor="rule-essential">Essenciais (%)</label>
          <input
            id="rule-essential"
            type="number"
            step="0.5"
            min="0"
            max="100"
            value={essential}
            onChange={(e) => setEssential(e.target.value)}
            required
          />
        </P.Field>

        <P.Field>
          <label htmlFor="rule-want">Desejos (%)</label>
          <input
            id="rule-want"
            type="number"
            step="0.5"
            min="0"
            max="100"
            value={want}
            onChange={(e) => setWant(e.target.value)}
            required
          />
        </P.Field>

        <P.Field>
          <label htmlFor="rule-savings">Poupança e Investimentos (%)</label>
          <input
            id="rule-savings"
            type="number"
            step="0.5"
            min="0"
            max="100"
            value={savings}
            onChange={(e) => setSavings(e.target.value)}
            required
          />
        </P.Field>

        <P.Field>
          <label htmlFor="rule-income-target">
            Renda Mensal Estimada (opcional, R$)
          </label>
          <input
            id="rule-income-target"
            type="number"
            step="0.01"
            min="0"
            placeholder="Usada quando ainda não há renda no mês"
            value={incomeTarget}
            onChange={(e) => setIncomeTarget(e.target.value)}
          />
        </P.Field>
      </P.FormGrid>

      <P.RowBetween>
        <P.Badge $tone={sumValid ? "income" : "expense"}>
          Soma atual: {sum.toFixed(1)}% {sumValid ? "(válida)" : "(precisa somar 100%)"}
        </P.Badge>
      </P.RowBetween>

      {error && <P.FieldError role="alert">{error}</P.FieldError>}

      <P.ActionsGroup>
        <P.PrimaryButton type="submit" disabled={submitting || !sumValid}>
          <FontAwesomeIcon icon={faCheck} aria-hidden="true" />
          Salvar regra
        </P.PrimaryButton>
        <P.SecondaryButton type="button" onClick={onCancel}>
          Cancelar
        </P.SecondaryButton>
      </P.ActionsGroup>
    </P.FormPanel>
  );
};

export default AllocationRuleFormPanel;
