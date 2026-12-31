import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleExclamation,
  faPenToSquare,
  faRotateRight,
} from "@fortawesome/free-solid-svg-icons";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import usePlanning from "../../Hooks/usePlanning";
import { usePrivacy } from "../../contexts/Privacy/usePrivacy";
import { useToast } from "../../contexts/Toast/useToast";
import SkeletonCustom from "../SkeletonCustom";
import AllocationRuleFormPanel from "./AllocationRuleFormPanel";
import LoadingLocker from "./LoadingLocker";
import PlanningMetricCard from "./PlanningMetricCard";
import {
  ALLOCATION_BUCKET_LABELS,
  ALLOCATION_BUCKET_TONES,
  type ToneVariant,
} from "./constants";
import * as S from "./styles";

const BUCKET_STATUS_META: Record<string, { label: string; tone: ToneVariant }> = {
  OnTarget: { label: "No alvo", tone: "income" },
  OverBudget: { label: "Acima", tone: "expense" },
  BelowTarget: { label: "Abaixo", tone: "warning" },
  NoIncomeBase: { label: "Sem base", tone: "neutral" },
};

const AllocationTab = () => {
  const {
    competence,
    allocationSummary,
    loadAllocationSummary,
    saveAllocationRule,
  } = usePlanning();
  const { formatMoney, hideValues } = usePrivacy();
  const { showSuccess, showError } = useToast();

  const [ruleFormOpen, setRuleFormOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [ruleError, setRuleError] = useState<string | null>(null);

  useEffect(() => {
    void loadAllocationSummary(competence);
  }, [competence, loadAllocationSummary]);

  const data = allocationSummary.data;
  const isRefreshing = allocationSummary.status === "loading" && Boolean(data);

  const chartData = useMemo(
    () =>
      (data?.buckets ?? []).map((b) => ({
        name: ALLOCATION_BUCKET_LABELS[b.bucket] ?? b.label,
        Planejado: b.plannedAmount,
        Realizado: b.realizedAmount,
      })),
    [data?.buckets],
  );

  const handleSaveRule = async (payload: {
    essentialPercent: number;
    wantPercent: number;
    savingsPercent: number;
    monthlyIncomeTarget: number | null;
  }) => {
    setSubmitting(true);
    setRuleError(null);
    try {
      const res = await saveAllocationRule(payload, competence);
      if (res.ok) {
        showSuccess("Regra atualizada.");
        setRuleFormOpen(false);
      } else {
        setRuleError(res.error);
        showError(res.error);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (allocationSummary.status === "loading" && !data) {
    return (
      <>
        <S.CardsGrid>
          <SkeletonCustom altura="176px" largura="100%" />
          <SkeletonCustom altura="176px" largura="100%" />
          <SkeletonCustom altura="176px" largura="100%" />
        </S.CardsGrid>
        <SkeletonCustom altura="280px" largura="100%" />
      </>
    );
  }

  if (allocationSummary.status === "failed" && !data) {
    return (
      <S.EmptyState role="alert">
        <p>{allocationSummary.error ?? "Erro ao carregar resumo 50/30/20."}</p>
        <S.SecondaryButton
          type="button"
          onClick={() => void loadAllocationSummary(competence)}
        >
          <FontAwesomeIcon icon={faRotateRight} aria-hidden="true" />
          Tentar novamente
        </S.SecondaryButton>
      </S.EmptyState>
    );
  }

  if (!data) return null;

  const incomeSourceLabel =
    data.incomeBaseSource === "Actual"
      ? "Renda do mês"
      : data.incomeBaseSource === "Target"
        ? "Renda estimada"
        : "Sem renda";

  return (
    <S.LockerRegion aria-busy={isRefreshing || submitting}>
      <LoadingLocker
        visible={isRefreshing}
        label="Atualizando equilíbrio..."
      />

      <S.Toolbar>
        <div>
          <S.CardTitle>
            Regra {data.rule.essentialPercent}/{data.rule.wantPercent}/
            {data.rule.savingsPercent}
          </S.CardTitle>
          <S.MutedText>
            Base: <S.TabularValue>{formatMoney(data.incomeBase)}</S.TabularValue>{" "}
            · {incomeSourceLabel}
            {(data.unallocatedAmount ?? 0) > 0 && (
              <>
                {" "}
                · Livre:{" "}
                <S.TabularValue>
                  {formatMoney(data.unallocatedAmount ?? 0)}
                </S.TabularValue>
              </>
            )}
          </S.MutedText>
        </div>

        <S.SecondaryButton
          type="button"
          disabled={submitting}
          onClick={() => {
            setRuleError(null);
            setRuleFormOpen((prev) => !prev);
          }}
        >
          <FontAwesomeIcon icon={faPenToSquare} aria-hidden="true" />
          Editar Regra
        </S.SecondaryButton>
      </S.Toolbar>

      {allocationSummary.status === "failed" && allocationSummary.error && (
        <S.Banner $tone="expense" role="alert">
          <span>
            <FontAwesomeIcon icon={faCircleExclamation} aria-hidden="true" />{" "}
            {allocationSummary.error}
          </span>
          <S.SecondaryButton
            type="button"
            onClick={() => void loadAllocationSummary(competence)}
          >
            Tentar novamente
          </S.SecondaryButton>
        </S.Banner>
      )}

      {data.incomeBaseSource === "None" && (
        <S.Banner $tone="warning">
          <span>Sem receita neste mês. Defina uma renda estimada para calcular os alvos.</span>
          <S.SecondaryButton
            type="button"
            onClick={() => setRuleFormOpen(true)}
          >
            Definir renda
          </S.SecondaryButton>
        </S.Banner>
      )}

      {ruleFormOpen && (
        <AllocationRuleFormPanel
          key={`${data.rule.essentialPercent}-${data.rule.wantPercent}-${data.rule.savingsPercent}-${data.rule.monthlyIncomeTarget ?? ""}`}
          rule={data.rule}
          submitting={submitting}
          apiError={ruleError}
          onSubmit={handleSaveRule}
          onCancel={() => {
            setRuleFormOpen(false);
            setRuleError(null);
          }}
        />
      )}

      <S.CardsGrid>
        {data.buckets.map((bucket) => {
          const statusMeta = BUCKET_STATUS_META[bucket.status] ?? {
            label: bucket.status,
            tone: "neutral" as const,
          };
          const bucketTone = ALLOCATION_BUCKET_TONES[bucket.bucket] ?? "balance";
          const barPercent =
            bucket.plannedAmount > 0
              ? (bucket.realizedAmount / bucket.plannedAmount) * 100
              : 0;
          const barTone: ToneVariant =
            bucket.status === "OverBudget"
              ? "expense"
              : bucket.status === "BelowTarget"
                ? "warning"
                : bucketTone;

          return (
            <PlanningMetricCard
              key={bucket.bucket}
              title={ALLOCATION_BUCKET_LABELS[bucket.bucket] ?? bucket.label}
              subSlot={<S.MutedText>Alvo {bucket.targetPercent}%</S.MutedText>}
              headerRight={
                <S.Badge $tone={statusMeta.tone}>{statusMeta.label}</S.Badge>
              }
              heroAmount={formatMoney(bucket.realizedAmount)}
              heroTone={statusMeta.tone}
              referenceText={formatMoney(bucket.plannedAmount)}
              progressPercent={barPercent}
              progressDisplayPercent={`${bucket.realizedPercentOfIncome.toFixed(0)}%`}
              barTone={barTone}
              percentTone={statusMeta.tone}
              ariaProgressLabel={`Execução de ${bucket.label}`}
              footerLeft={
                <S.MutedText>
                  Desvio{" "}
                  <S.TabularValue $tone={statusMeta.tone}>
                    {bucket.varianceAmount > 0 ? "+" : ""}
                    {formatMoney(bucket.varianceAmount)}
                  </S.TabularValue>
                </S.MutedText>
              }
              footerRight={
                <S.MutedText>
                  {bucket.variancePercent > 0 ? "+" : ""}
                  {bucket.variancePercent.toFixed(1)} pp
                </S.MutedText>
              }
            />
          );
        })}
      </S.CardsGrid>

      <S.SurfaceCard>
        <S.CardTitle>Planejado vs. Realizado</S.CardTitle>
        <S.ChartWrapper>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 8, right: 16, left: 0, bottom: 8 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--border-subtle)"
              />
              <XAxis
                dataKey="name"
                stroke="var(--text-secondary)"
                fontSize={12}
              />
              <YAxis
                stroke="var(--text-secondary)"
                fontSize={12}
                width={68}
                tickFormatter={(v: number) => {
                  if (hideValues) return "•••";
                  const abs = Math.abs(v);
                  if (abs >= 1_000_000) {
                    return `R$ ${(v / 1_000_000).toFixed(1).replace(".0", "")}M`;
                  }
                  if (abs >= 1_000) {
                    return `R$ ${(v / 1_000).toFixed(1).replace(".0", "")}k`;
                  }
                  return `R$ ${Math.round(v)}`;
                }}
              />
              <Tooltip
                formatter={(value: unknown) => formatMoney(Number(value) || 0)}
                contentStyle={{
                  backgroundColor: "var(--bg-surface)",
                  border: "1px solid var(--border-subtle)",
                  borderRadius: "12px",
                  color: "var(--text-primary)",
                }}
              />
              <Legend />
              <Bar
                dataKey="Planejado"
                fill="var(--color-balance)"
                radius={[6, 6, 0, 0]}
              />
              <Bar
                dataKey="Realizado"
                fill="var(--brand-accent)"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </S.ChartWrapper>
      </S.SurfaceCard>

      {data.unclassifiedCategories.length > 0 && (
        <S.Banner $tone="warning">
          <span>
            <strong>{data.unclassifiedCategories.length}</strong> categoria(s)
            sem classificação (
            <S.TabularValue $tone="warning">
              {formatMoney(data.unclassifiedAmount)}
            </S.TabularValue>
            ).
          </span>
          <S.InlineLink as={Link} to="/categorias">
            Classificar em Categorias
          </S.InlineLink>
        </S.Banner>
      )}
    </S.LockerRegion>
  );
};

export default AllocationTab;
