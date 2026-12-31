import { useMemo } from "react";
import {
  Line,
  LineChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import Seletor from "../../Seletor";
import { GraficoLinhaContainer } from "./styles";
import { ChartStateBox } from "../styles";
import useTransactions from "../../../Hooks/useTransactions";
import { useFormNew } from "../../../contexts/FormNew/useFormNew";
import SkeletonCustom from "../../SkeletonCustom";
import Button from "../../Button";
import useIsMobile from "../../../Hooks/useIsMobile";
import { usePrivacy } from "../../../contexts/Privacy/usePrivacy";
import { formatCompactCurrencyTick } from "../../../Utils/transactionTotals";

const GraficoLinha = () => {
  const { formatMoney, hideValues } = usePrivacy();
  const {
    itemsPeriodoComparativo: {
      itemsComparativo: items,
      statusComparativo,
      errorComparativo,
      qtdMeses,
    },
    filtros: { aplicarPeriodoComparativo },
  } = useTransactions();
  const { abreModal } = useFormNew();
  const isMobile = useIsMobile();

  const data = useMemo(() => {
    return items.map((item) => {
      const d = new Date(item.month);

      const mes = d.toLocaleString("pt-BR", {
        month: "short",
        timeZone: "UTC",
      });

      const ano = String(d.getUTCFullYear()).slice(-2);

      return {
        ...item,
        monthLabel: `${mes}/${ano}`,
      };
    });
  }, [items]);

  const isLoading = statusComparativo === "loading";
  const isError = statusComparativo === "failed";
  const isEmpty = statusComparativo === "succeeded" && items.length === 0;
  const hasData = statusComparativo === "succeeded" && items.length > 0;

  return (
    <GraficoLinhaContainer>
      <div className="chart-header line-header">
        <h2>Comparativo Mensal</h2>
        <div className="comparativo-controls">
          <Seletor page="comparativo" />
        </div>
      </div>

      <div className="infos-container">
        {isLoading && (
          <SkeletonCustom altura={isMobile ? "240px" : "320px"} largura="100%" />
        )}

        {isError && (
          <ChartStateBox role="alert">
            <p className="error-msg">
              {errorComparativo || "Não foi possível carregar o comparativo mensal."}
            </p>
            <Button
              variant="secondary"
              type="button"
              onClick={() => aplicarPeriodoComparativo(qtdMeses)}
            >
              Tentar novamente
            </Button>
          </ChartStateBox>
        )}

        {isEmpty && (
          <ChartStateBox>
            <p>Nenhum dado comparativo encontrado para o intervalo selecionado.</p>
            <Button
              variant="primary"
              type="button"
              icon="plus"
              onClick={() => abreModal("despesa")}
            >
              Nova transação
            </Button>
          </ChartStateBox>
        )}

        {hasData && (
          <div className="line-chart-wrapper">
            <ResponsiveContainer width="100%" height={isMobile ? 240 : 320}>
              <LineChart
                data={data}
                margin={{
                  top: 8,
                  right: 12,
                  left: 0,
                  bottom: 8,
                }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--border-subtle)"
                />
                <XAxis
                  tickMargin={10}
                  tick={{ fill: "var(--text-secondary)", fontSize: 12 }}
                  axisLine={{ stroke: "var(--border-subtle)" }}
                  tickLine={false}
                  dataKey="monthLabel"
                />
                <YAxis
                  width={isMobile ? 64 : 74}
                  tick={{ fill: "var(--text-secondary)", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value) =>
                    hideValues
                      ? "R$ •••"
                      : formatCompactCurrencyTick(Number(value))
                  }
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--bg-surface)",
                    borderColor: "var(--border-subtle)",
                    borderRadius: "var(--radius-md)",
                    color: "var(--text-primary)",
                  }}
                  formatter={(value) => formatMoney(Number(value))}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="income"
                  name="Receitas"
                  strokeWidth={2.5}
                  stroke="var(--color-income)"
                  activeDot={{ r: 6 }}
                  dot={{ r: 3 }}
                  animationDuration={500}
                  connectNulls
                />
                <Line
                  type="monotone"
                  dataKey="expense"
                  name="Despesas"
                  strokeWidth={2.5}
                  stroke="var(--color-expense)"
                  activeDot={{ r: 6 }}
                  dot={{ r: 3 }}
                  animationDuration={500}
                  connectNulls
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </GraficoLinhaContainer>
  );
};

export default GraficoLinha;
