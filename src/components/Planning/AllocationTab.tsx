import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleExclamation,
  faPenToSquare,
  faRotateRight,
  faSpinner,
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
import {
  ALLOCATION_BUCKET_LABELS,
  ALLOCATION_BUCKET_TONES,
  type ToneVariant,
} from "./constants";
import { upsertAllocationRule } from "../../Store/reducers/planning";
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
      if (upsertAllocationRule.fulfilled.match(res)) {
        showSuccess("Regra atualizada.");
        setRuleFormOpen(false);
      } else {
        const msg =
          (res.payload as string) || "Erro ao salvar regra de alocação.";
        setRuleError(msg);
        showError(msg);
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

  const chartData = data.buckets.map((b) => ({
    name: ALLOCATION_BUCKET_LABELS[b.bucket] ?? b.label,
    Planejado: b.plannedAmount,
    Realizado: b.realizedAmount,
  }));

  const incomeSourceLabel =
    data.incomeBaseSource === "Actual"
      ? "Renda do mês"
      : data.incomeBaseSource === "Target"
        ? "Renda estimada"
        : "Sem renda";

  return (
    <S.LockerRegion aria-busy={isRefreshing || submitting}>
      {isRefreshing && (
        <S.LockerOverlay role="status" aria-live="polite">
          <S.LockerPill>
            <FontAwesomeIcon icon={faSpinner} spin aria-hidden="true" />
            Atualizando equilíbrio...
          </S.LockerPill>
        </S.LockerOverlay>
      )}

      <S.Toolbar>
        <div>
          <S.CardTitle>
            Regra {data.rule.essentialPercent}/{data.rule.wantPercent}/
            {data.rule.savingsPercent}
          </S.CardTitle>
          <S.MutedText>
            Base: <S.TabularValue>{formatMoney(data.incomeBase)}</S.TabularValue>{" "}
            · {incomeSourceLabel}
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
            <S.ItemCard key={bucket.bucket}>
              <S.CardTopRow>
                <S.CardIdentity>
                  <S.TruncatedTitle title={bucket.label}>
                    {ALLOCATION_BUCKET_LABELS[bucket.bucket] ?? bucket.label}
                  </S.TruncatedTitle>
                  <S.CardSubSlot>
                    <S.MutedText>Alvo {bucket.targetPercent}%</S.MutedText>
                  </S.CardSubSlot>
                </S.CardIdentity>
                <S.Badge $tone={statusMeta.tone}>{statusMeta.label}</S.Badge>
              </S.CardTopRow>

              <S.CardHeroRow>
                <S.HeroAmount $tone={statusMeta.tone}>
                  {formatMoney(bucket.realizedAmount)}
                </S.HeroAmount>
                <S.MutedText>
                  de{" "}
                  <S.TabularValue>
                    {formatMoney(bucket.plannedAmount)}
                  </S.TabularValue>
                </S.MutedText>
              </S.CardHeroRow>

              <S.ProgressRow>
                <S.ProgressTrack
                  role="progressbar"
                  aria-valuenow={Math.min(100, Math.round(barPercent))}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`Execução de ${bucket.label}`}
                >
                  <S.ProgressFill $percent={barPercent} $tone={barTone} />
                </S.ProgressTrack>
                <S.PercentLabel $tone={statusMeta.tone}>
                  {bucket.realizedPercentOfIncome.toFixed(0)}%
                </S.PercentLabel>
              </S.ProgressRow>

              <S.CardFooterRow>
                <S.MutedText>
                  Desvio{" "}
                  <S.TabularValue $tone={statusMeta.tone}>
                    {bucket.varianceAmount > 0 ? "+" : ""}
                    {formatMoney(bucket.varianceAmount)}
                  </S.TabularValue>
                </S.MutedText>
                <S.MutedText>
                  {bucket.variancePercent > 0 ? "+" : ""}
                  {bucket.variancePercent.toFixed(1)} pp
                </S.MutedText>
              </S.CardFooterRow>
            </S.ItemCard>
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
                tickFormatter={(v: number) =>
                  hideValues ? "•••" : formatMoney(v)
                }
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
