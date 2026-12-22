import { useMemo, useState } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { usePrivacy } from "../../../contexts/Privacy/usePrivacy";
import useTransactions from "../../../Hooks/useTransactions";
import { useFormNew } from "../../../contexts/FormNew/useFormNew";
import useIsMobile from "../../../Hooks/useIsMobile";
import { ContainerCor, GraficoRoscaContainer } from "./styles";
import { ChartStateBox } from "../styles";
import Button from "../../Button";
import Loader from "../../Loader";

type TipoGrafico = "receita" | "despesa";

const GraficoRosca = () => {
  const { formatMoney } = usePrivacy();
  const [typeCategoria, setTypeCategoria] = useState<TipoGrafico>("despesa");
  const {
    itemsPeriodo: {
      itemsFiltrados,
      statusPeriodo,
      errorPeriodo,
      startDate,
      endDate,
    },
    fetchPeriodo,
  } = useTransactions();
  const { abreModal } = useFormNew();
  const isMobile = useIsMobile();

  const tipo = typeCategoria === "receita" ? 0 : 1;

  const titulo = {
    despesa: "Gastos por categoria",
    receita: "Ganhos por categoria",
  };

  const data = useMemo(() => {
    const transacoesFiltradasPorTipo = itemsFiltrados.filter(
      (t) => t.type === tipo,
    );

    const mapa = new Map<string, { value: number; color: string }>();
    transacoesFiltradasPorTipo.forEach((t) => {
      const nomeCategoria = t.categoria?.name || "Sem categoria";
      const cor = t.categoria?.cor.url || "var(--text-muted)";

      const atual = mapa.get(nomeCategoria);

      if (atual) {
        mapa.set(nomeCategoria, {
          value: atual.value + t.valor,
          color: atual.color ?? cor,
        });
      } else {
        mapa.set(nomeCategoria, {
          value: t.valor,
          color: cor,
        });
      }
    });

    return Array.from(mapa.entries())
      .sort((a, b) => b[1].value - a[1].value)
      .map(([name, { value, color }]) => ({
        name,
        value,
        color,
      }));
  }, [itemsFiltrados, tipo]);

  const isLoading = statusPeriodo === "loading";
  const isError = statusPeriodo === "failed";
  const isEmpty = statusPeriodo === "succeeded" && data.length === 0;
  const hasData = statusPeriodo === "succeeded" && data.length > 0;

  return (
    <GraficoRoscaContainer>
      <div className="chart-header">
        <h2>{titulo[typeCategoria]}</h2>
        <div
          className="segmented-toggle"
          role="group"
          aria-label="Tipo de categoria"
        >
          <Button
            className="toggle-btn"
            variant={typeCategoria === "despesa" ? "danger" : "secondary"}
            padding="small"
            aria-pressed={typeCategoria === "despesa"}
            onClick={() => setTypeCategoria("despesa")}
          >
            Despesa
          </Button>
          <Button
            className="toggle-btn"
            variant={typeCategoria === "receita" ? "primary" : "secondary"}
            padding="small"
            aria-pressed={typeCategoria === "receita"}
            onClick={() => setTypeCategoria("receita")}
          >
            Receita
          </Button>
        </div>
      </div>

      <div className="infos-container">
        {isLoading && <Loader legenda={false} />}

        {isError && (
          <ChartStateBox role="alert">
            <p className="error-msg">
              {errorPeriodo || "Não foi possível carregar as categorias."}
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
            <p>
              {typeCategoria === "despesa"
                ? "Nenhuma despesa registrada neste período."
                : "Nenhuma receita registrada neste período."}
            </p>
            <Button
              variant="primary"
              type="button"
              icon="plus"
              onClick={() => abreModal(typeCategoria)}
            >
              {typeCategoria === "despesa" ? "Nova despesa" : "Nova receita"}
            </Button>
          </ChartStateBox>
        )}

        {hasData && (
          <>
            <div className="chart-area">
              <ResponsiveContainer width="100%" height={isMobile ? 150 : 200}>
                <PieChart>
                  <Pie
                    data={data}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={isMobile ? 36 : 56}
                    outerRadius={isMobile ? 58 : 88}
                    paddingAngle={2}
                  >
                    {data.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--bg-surface)",
                      borderColor: "var(--border-subtle)",
                      borderRadius: "var(--radius-md)",
                      color: "var(--text-primary)",
                    }}
                    formatter={(value) => formatMoney(Number(value))}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="legenda-container">
              {data.slice(0, 5).map((c) => (
                <div key={c.name} className="legenda-item">
                  <div className="cat-name-group">
                    <ContainerCor bg={c.color} aria-hidden="true" />
                    <span className="cat-name">{c.name}</span>
                  </div>
                  <p className={`tabular-nums ${typeCategoria}`}>
                    {formatMoney(c.value)}
                  </p>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </GraficoRoscaContainer>
  );
};

export default GraficoRosca;
