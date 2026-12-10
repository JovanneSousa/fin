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
    <SeletorSection
      className="shadow"
      page="comparativo"
      positionTitle="space-between"
    >
      <div className="container-title">
        <div className="title-mes">
          <p>
            <strong>
              {inicioPeriodo.toLocaleString("pt-BR", { month: "long" })}{" "}
            </strong>{" "}
            de {inicioPeriodo.getFullYear()} até{" "}
            <strong>
              {fimPeriodo.toLocaleString("pt-BR", { month: "long" })}
            </strong>{" "}
            de {fimPeriodo.getFullYear()}
          </p>
        </div>
      </div>
      <div className="container-pill">
        <ButtonPill
          radius={false}
          children="3 Meses"
          onClick={() => aplicarFiltroMesesComparativo(3)}
          className={qtdMeses === 3 ? "is-active" : ""}
        />
        <ButtonPill
          radius={false}
          children="6 Meses"
          onClick={() => aplicarFiltroMesesComparativo(6)}
          className={qtdMeses === 6 ? "is-active" : ""}
        />
        <ButtonPill
          radius={false}
          children="1 Ano"
          onClick={() => aplicarFiltroMesesComparativo(12)}
          className={qtdMeses === 12 ? "is-active" : ""}
        />
      </div>
    </SeletorSection>
  );
};
