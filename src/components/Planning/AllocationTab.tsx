import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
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
import {
  ALLOCATION_BUCKET_LABELS,
  ALLOCATION_BUCKET_TONES,
  type ToneVariant,
} from "./constants";
import {
  AllocationBucket,
  upsertAllocationRule,
} from "../../Store/reducers/planning";
import { updateCategoria } from "../../Store/reducers/categories";
import * as P from "./styles";

const BUCKET_STATUS_META: Record<string, { label: string; tone: ToneVariant }> = {
  OnTarget: { label: "No alvo", tone: "income" },
  OverBudget: { label: "Acima do teto", tone: "expense" },
  BelowTarget: { label: "Abaixo da meta", tone: "warning" },
  NoIncomeBase: { label: "Sem base de renda", tone: "neutral" },
};

const AllocationTab = () => {
  const {
    competence,
    allocationSummary,
    loadAllocationSummary,
    saveAllocationRule,
    classifyCategoryBucket,
  } = usePlanning();
  const { formatMoney, hideValues } = usePrivacy();
  const { showSuccess, showError } = useToast();

  const [ruleFormOpen, setRuleFormOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [classifyingId, setClassifyingId] = useState<string | null>(null);

  useEffect(() => {
    void loadAllocationSummary(competence);
  }, [competence, loadAllocationSummary]);

  const data = allocationSummary.data;

  const handleSaveRule = async (payload: {
    essentialPercent: number;
    wantPercent: number;
    savingsPercent: number;
    monthlyIncomeTarget: number | null;
  }) => {
    setSubmitting(true);
    try {
      const res = await saveAllocationRule(payload, competence);
      if (upsertAllocationRule.fulfilled.match(res)) {
        showSuccess("Regra de alocação atualizada.");
        setRuleFormOpen(false);
      } else {
        showError(
          (res.payload as string) || "Erro ao salvar regra de alocação.",
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleClassifyInline = async (categoryId: string, rawValue: string) => {
    const bucket = rawValue === "" ? null : Number(rawValue);
    if (bucket === null) return;
    setClassifyingId(categoryId);
    try {
      const res = await classifyCategoryBucket(categoryId, bucket, competence);
      if (updateCategoria.fulfilled.match(res)) {
        showSuccess("Categoria classificada na regra 50/30/20.");
      } else {
        showError(
          (res.payload as string) || "Erro ao classificar categoria.",
        );
      }
    } finally {
      setClassifyingId(null);
    }
  };

  if (allocationSummary.status === "loading" && !data) {
    return (
      <P.CardsGrid>
        <SkeletonCustom altura="150px" largura="100%" />
        <SkeletonCustom altura="150px" largura="100%" />
        <SkeletonCustom altura="150px" largura="100%" />
      </P.CardsGrid>
    );
  }

  if (allocationSummary.status === "failed" && !data) {
    return (
      <P.EmptyState>
        <p>{allocationSummary.error ?? "Erro ao carregar resumo 50/30/20."}</p>
        <P.SecondaryButton
          type="button"
          onClick={() => void loadAllocationSummary(competence)}
        >
          <FontAwesomeIcon icon={faRotateRight} aria-hidden="true" />
          Tentar novamente
        </P.SecondaryButton>
      </P.EmptyState>
    );
  }

  if (!data) return null;

  const chartData = data.buckets.map((b) => ({
    name: ALLOCATION_BUCKET_LABELS[b.bucket] ?? b.label,
    Planejado: b.plannedAmount,
    Realizado: b.realizedAmount,
  }));

  return (
    <>
      <P.Toolbar>
        <div>
          <P.CardTitle>
            Regra {data.rule.essentialPercent}/{data.rule.wantPercent}/
            {data.rule.savingsPercent}
          </P.CardTitle>
          <P.MutedText>
            Base de cálculo:{" "}
            <P.TabularValue>{formatMoney(data.incomeBase)}</P.TabularValue> (
            {data.incomeBaseSource === "Actual"
              ? "Renda realizada no mês"
              : data.incomeBaseSource === "Target"
                ? "Renda mensal estimada"
                : "Sem renda lançada"}
            )
          </P.MutedText>
        </div>

        <P.SecondaryButton
          type="button"
          onClick={() => setRuleFormOpen((prev) => !prev)}
        >
          <FontAwesomeIcon icon={faPenToSquare} aria-hidden="true" />
          Editar Regra
        </P.SecondaryButton>
      </P.Toolbar>

      {data.incomeBaseSource === "None" && (
        <P.Banner $tone="warning">
          <span>
            Nenhuma receita lançada nesta competência. Lance uma receita ou
            configure uma Renda Mensal Estimada na regra para calcular os alvos
            em reais.
          </span>
          <P.SecondaryButton type="button" onClick={() => setRuleFormOpen(true)}>
            Definir renda estimada
          </P.SecondaryButton>
        </P.Banner>
      )}

      {data.incomeBaseSource === "Target" && (
        <P.Banner $tone="balance">
          <span>
            Usando sua Renda Mensal Estimada ({formatMoney(data.incomeBase)})
            como base enquanto não há receitas realizadas em {data.competence}.
          </span>
        </P.Banner>
      )}

      {ruleFormOpen && (
        <AllocationRuleFormPanel
          rule={data.rule}
          submitting={submitting}
          onSubmit={handleSaveRule}
          onCancel={() => setRuleFormOpen(false)}
        />
      )}

      <P.CardsGrid>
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

          return (
            <P.ItemCard key={bucket.bucket}>
              <P.RowBetween>
                <P.CardTitle>{bucket.label}</P.CardTitle>
                <P.Badge $tone={statusMeta.tone}>{statusMeta.label}</P.Badge>
              </P.RowBetween>

              <P.RowBetween>
                <P.MutedText>Alvo: {bucket.targetPercent}%</P.MutedText>
                <P.TabularValue $tone={statusMeta.tone}>
                  {bucket.realizedPercentOfIncome.toFixed(1)}% da renda
                </P.TabularValue>
              </P.RowBetween>

              <P.ProgressTrack>
                <P.ProgressFill
                  $percent={barPercent}
                  $tone={
                    bucket.status === "OverBudget"
                      ? "expense"
                      : bucket.status === "BelowTarget"
                        ? "warning"
                        : bucketTone
                  }
                />
              </P.ProgressTrack>

              <P.RowBetween>
                <P.MutedText>
                  Realizado:{" "}
                  <P.TabularValue>
                    {formatMoney(bucket.realizedAmount)}
                  </P.TabularValue>
                </P.MutedText>
                <P.MutedText>
                  Planejado:{" "}
                  <P.TabularValue>
                    {formatMoney(bucket.plannedAmount)}
                  </P.TabularValue>
                </P.MutedText>
              </P.RowBetween>
            </P.ItemCard>
          );
        })}
      </P.CardsGrid>

      <P.SurfaceCard>
        <P.CardTitle>Planejado vs. Realizado por Balde</P.CardTitle>
        <P.ChartWrapper>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
              <XAxis dataKey="name" stroke="var(--text-secondary)" fontSize={12} />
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
        </P.ChartWrapper>
      </P.SurfaceCard>

      {data.unclassifiedCategories.length > 0 && (
        <P.SurfaceCard>
          <P.CardHeader>
            <div>
              <P.CardTitle>Gastos sem balde definido</P.CardTitle>
              <P.MutedText>
                Total não classificado:{" "}
                <P.TabularValue $tone="warning">
                  {formatMoney(data.unclassifiedAmount)}
                </P.TabularValue>{" "}
                ({data.unclassifiedPercentOfIncome.toFixed(1)}% da base)
              </P.MutedText>
            </div>
          </P.CardHeader>

          {data.unclassifiedCategories.map((item) => (
            <P.UnclassifiedRow key={item.categoryId}>
              <div>
                <strong>{item.categoryName}</strong>
                <div>
                  <P.MutedText>
                    Gasto no mês:{" "}
                    <P.TabularValue>{formatMoney(item.amount)}</P.TabularValue>
                  </P.MutedText>
                </div>
              </div>

              <select
                aria-label={`Classificar balde da categoria ${item.categoryName}`}
                defaultValue=""
                disabled={classifyingId === item.categoryId}
                onChange={(e) =>
                  void handleClassifyInline(item.categoryId, e.target.value)
                }
              >
                <option value="">Classificar agora...</option>
                <option value={AllocationBucket.Essential}>Essenciais</option>
                <option value={AllocationBucket.Want}>Desejos</option>
                <option value={AllocationBucket.Savings}>Poupança</option>
              </select>
            </P.UnclassifiedRow>
          ))}
        </P.SurfaceCard>
      )}
    </>
  );
};

export default AllocationTab;
