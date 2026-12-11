import { useMemo } from "react";
import type { BaseSeletorProps } from ".";
import ButtonPill from "../ButtonPill";
import { SeletorSection } from "./styles";
import { subtraiMeses, ultimoDiaMesAtual } from "../../Utils/Datas";

export const ComparativoSeletor = ({
  filtros,
  itemsPeriodoComparativo,
}: BaseSeletorProps) => {
  const { aplicarPeriodoComparativo } = filtros;
  const qtdMeses = itemsPeriodoComparativo.qtdMeses;

  const { inicioPeriodo, fimPeriodo } = useMemo(() => {
    const fim = ultimoDiaMesAtual();
    const inicio = subtraiMeses(fim, qtdMeses);
    return { inicioPeriodo: inicio, fimPeriodo: fim };
  }, [qtdMeses]);

  const aplicarFiltroMesesComparativo = (meses: number) => {
    aplicarPeriodoComparativo(meses);
  };

  return (
    <SeletorSection page="comparativo" positionTitle="space-between">
      <div className="container-title">
        <p className="comparativo-range tabular-nums">
          <strong>
            {inicioPeriodo.toLocaleString("pt-BR", { month: "long" })}
          </strong>{" "}
          de {inicioPeriodo.getFullYear()} até{" "}
          <strong>
            {fimPeriodo.toLocaleString("pt-BR", { month: "long" })}
          </strong>{" "}
          de {fimPeriodo.getFullYear()}
        </p>
      </div>
      <div className="container-pill" role="group" aria-label="Intervalo do comparativo">
        <ButtonPill
          radius={false}
          aria-pressed={qtdMeses === 3}
          onClick={() => aplicarFiltroMesesComparativo(3)}
          className={qtdMeses === 3 ? "is-active" : ""}
        >
          3 Meses
        </ButtonPill>
        <ButtonPill
          radius={false}
          aria-pressed={qtdMeses === 6}
          onClick={() => aplicarFiltroMesesComparativo(6)}
          className={qtdMeses === 6 ? "is-active" : ""}
        >
          6 Meses
        </ButtonPill>
        <ButtonPill
          radius={false}
          aria-pressed={qtdMeses === 12}
          onClick={() => aplicarFiltroMesesComparativo(12)}
          className={qtdMeses === 12 ? "is-active" : ""}
        >
          1 Ano
        </ButtonPill>
      </div>
    </SeletorSection>
  );
};
