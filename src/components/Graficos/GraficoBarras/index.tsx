import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { BarContainer } from "./styles";
import { ChartStateBox } from "../styles";
import { useMemo } from "react";
import useTransactions from "../../../Hooks/useTransactions";
import { useFormNew } from "../../../contexts/FormNew/useFormNew";
import useIsMobile from "../../../Hooks/useIsMobile";
import Loader from "../../Loader";
import LegendaItem from "./LegendaItem";
import Button from "../../Button";
import { usePrivacy } from "../../../contexts/Privacy/usePrivacy";

const GraficoBarras = () => {
  const { formatMoney, hideValues } = usePrivacy();
  const {
    itemsPeriodo: {
      itemsFiltrados,
      statusPeriodo,
      errorPeriodo,
      startDate,
      endDate,
    },
    mesSelecionado,
    fetchPeriodo,
  } = useTransactions();
  const { abreModal } = useFormNew();
  const isMobile = useIsMobile();

  const { receitaTotal, despesaTotal } = useMemo(() => {
    return itemsFiltrados.reduce(
      (acc, t) => {
        if (t.type === 0) acc.receitaTotal += t.valor;
        if (t.type === 1) acc.despesaTotal += t.valor;
        return acc;
      },
      { receitaTotal: 0, despesaTotal: 0 },
    );
  }, [itemsFiltrados]);

  const nomeMes = useMemo(() => {
    return new Intl.DateTimeFormat("pt-BR", {
      month: "long",
    }).format(mesSelecionado);
  }, [mesSelecionado]);

  const data = {
    name: nomeMes,
    receita: receitaTotal,
    despesa: despesaTotal,
  };

  const isLoading = statusPeriodo === "loading";
  const isError = statusPeriodo === "failed";
  const isEmpty = statusPeriodo === "succeeded" && itemsFiltrados.length === 0;
  const hasData = statusPeriodo === "succeeded" && itemsFiltrados.length > 0;

  return (
    <BarContainer>
      <div className="chart-header">
        <h2>Visão Geral</h2>
        <span className="chart-month-badge">{nomeMes}</span>
      </div>

      <div className="infos-container">
        {isLoading && <Loader legenda={false} />}

        {isError && (
          <ChartStateBox role="alert">
            <p className="error-msg">
              {errorPeriodo || "Não foi possível carregar a visão geral."}
            </p>
            <Button
              variant="secondary"
              type="button"
              onClick={() => startDate && endDate && fetchPeriodo(startDate, endDate)}
            >
              Tentar novamente
            </Button>
          </ChartStateBox>
        )}

        {isEmpty && (
          <ChartStateBox>
            <p>Nenhuma movimentação registrada neste período.</p>
            <Button
              variant="primary"
              type="button"
              icon="plus"
              onClick={() => abreModal("despesa")}
            >
              Nova despesa
            </Button>
          </ChartStateBox>
        )}

        {hasData && (
          <>
            <div className="chart-area">
              <ResponsiveContainer width="100%" height={isMobile ? 160 : 200}>
                <BarChart
                  key={isMobile ? "mobile" : "desktop"}
                  data={[data]}
                  margin={{ top: 8, right: 4, left: 0, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="var(--border-subtle)"
                  />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: "var(--text-secondary)", fontSize: 12 }}
                    axisLine={{ stroke: "var(--border-subtle)" }}
                    tickLine={false}
                  />
                  {!isMobile && (
                    <YAxis
                      width={64}
                      tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(value) =>
                        hideValues
                          ? "R$ •••"
                          : `R$ ${Number(value).toLocaleString("pt-BR")}`
                      }
                    />
                  )}
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--bg-surface)",
                      borderColor: "var(--border-subtle)",
                      borderRadius: "var(--radius-md)",
                      color: "var(--text-primary)",
                    }}
                    formatter={(value) => formatMoney(Number(value))}
                  />
                  <Bar
                    dataKey="receita"
                    name="Receitas"
                    fill="var(--color-income)"
                    radius={[6, 6, 0, 0]}
                    barSize={isMobile ? 22 : 28}
                  />
                  <Bar
                    dataKey="despesa"
                    name="Despesas"
                    fill="var(--color-expense)"
                    radius={[6, 6, 0, 0]}
                    barSize={isMobile ? 22 : 28}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="legenda-container">
              <LegendaItem
                label="Receitas"
                value={receitaTotal}
                loading={isLoading}
                className="receita"
              />
              <LegendaItem
                label="Despesas"
                value={despesaTotal}
                loading={isLoading}
                className="despesa"
              />
              <LegendaItem
                label="Balanço Mensal"
                value={receitaTotal - despesaTotal}
                loading={isLoading}
              />
            </div>
          </>
        )}
      </div>
    </BarContainer>
  );
};

export default GraficoBarras;
