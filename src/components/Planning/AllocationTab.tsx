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
import * as S from "./styles";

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
      <S.CardsGrid>
        <SkeletonCustom altura="150px" largura="100%" />
        <SkeletonCustom altura="150px" largura="100%" />
        <SkeletonCustom altura="150px" largura="100%" />
      </S.CardsGrid>
    );
  }

  if (allocationSummary.status === "failed" && !data) {
    return (
      <S.EmptyState>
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

  return (
    <>
      <S.Toolbar>
        <div>
          <S.CardTitle>
            Regra {data.rule.essentialPercent}/{data.rule.wantPercent}/
            {data.rule.savingsPercent}
          </S.CardTitle>
          <S.MutedText>
            Base de cálculo:{" "}
            <S.TabularValue>{formatMoney(data.incomeBase)}</S.TabularValue> (
            {data.incomeBaseSource === "Actual"
              ? "Renda realizada no mês"
              : data.incomeBaseSource === "Target"
                ? "Renda mensal estimada"
                : "Sem renda lançada"}
            )
          </S.MutedText>
        </div>

        <S.SecondaryButton
          type="button"
          onClick={() => setRuleFormOpen((prev) => !prev)}
        >
          <FontAwesomeIcon icon={faPenToSquare} aria-hidden="true" />
          Editar Regra
        </S.SecondaryButton>
      </S.Toolbar>

      {data.incomeBaseSource === "None" && (
        <S.Banner $tone="warning">
          <span>
            Nenhuma receita lançada nesta competência. Lance uma receita ou
            configure uma Renda Mensal Estimada na regra para calcular os alvos
            em reais.
          </span>
          <S.SecondaryButton type="button" onClick={() => setRuleFormOpen(true)}>
            Definir renda estimada
          </S.SecondaryButton>
        </S.Banner>
      )}

      {data.incomeBaseSource === "Target" && (
        <S.Banner $tone="balance">
          <span>
            Usando sua Renda Mensal Estimada ({formatMoney(data.incomeBase)})
            como base enquanto não há receitas realizadas em {data.competence}.
          </span>
        </S.Banner>
      )}

      {ruleFormOpen && (
        <AllocationRuleFormPanel
          rule={data.rule}
          submitting={submitting}
          onSubmit={handleSaveRule}
          onCancel={() => setRuleFormOpen(false)}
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

          return (
            <S.ItemCard key={bucket.bucket}>
              <S.RowBetween>
                <S.CardTitle>{bucket.label}</S.CardTitle>
                <S.Badge $tone={statusMeta.tone}>{statusMeta.label}</S.Badge>
              </S.RowBetween>

              <S.RowBetween>
                <S.MutedText>Alvo: {bucket.targetPercent}%</S.MutedText>
                <S.TabularValue $tone={statusMeta.tone}>
                  {bucket.realizedPercentOfIncome.toFixed(1)}% da renda
                </S.TabularValue>
              </S.RowBetween>

              <S.ProgressTrack>
                <S.ProgressFill
                  $percent={barPercent}
                  $tone={
                    bucket.status === "OverBudget"
                      ? "expense"
                      : bucket.status === "BelowTarget"
                        ? "warning"
                        : bucketTone
                  }
                />
              </S.ProgressTrack>

              <S.RowBetween>
                <S.MutedText>
                  Realizado:{" "}
                  <S.TabularValue>
                    {formatMoney(bucket.realizedAmount)}
                  </S.TabularValue>
                </S.MutedText>
                <S.MutedText>
                  Planejado:{" "}
                  <S.TabularValue>
                    {formatMoney(bucket.plannedAmount)}
                  </S.TabularValue>
                </S.MutedText>
              </S.RowBetween>
            </S.ItemCard>
          );
        })}
      </S.CardsGrid>

      <S.SurfaceCard>
        <S.CardTitle>Planejado vs. Realizado por Balde</S.CardTitle>
        <S.ChartWrapper>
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
        </S.ChartWrapper>
      </S.SurfaceCard>

      {data.unclassifiedCategories.length > 0 && (
        <S.SurfaceCard>
          <S.CardHeader>
            <div>
              <S.CardTitle>Gastos sem balde definido</S.CardTitle>
              <S.MutedText>
                Total não classificado:{" "}
                <S.TabularValue $tone="warning">
                  {formatMoney(data.unclassifiedAmount)}
                </S.TabularValue>{" "}
                ({data.unclassifiedPercentOfIncome.toFixed(1)}% da base)
              </S.MutedText>
            </div>
          </S.CardHeader>

          {data.unclassifiedCategories.map((item) => (
            <S.UnclassifiedRow key={item.categoryId}>
              <div>
                <strong>{item.categoryName}</strong>
                <div>
                  <S.MutedText>
                    Gasto no mês:{" "}
                    <S.TabularValue>{formatMoney(item.amount)}</S.TabularValue>
                  </S.MutedText>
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
            </S.UnclassifiedRow>
          ))}
        </S.SurfaceCard>
      )}
    </>
  );
};

export default AllocationTab;
