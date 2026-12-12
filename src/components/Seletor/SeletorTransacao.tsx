import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCalendarDays, faChevronDown } from "@fortawesome/free-solid-svg-icons";
import type { BaseSeletorProps } from ".";
import { SeletorSection } from "./styles";
import Button from "../Button";
import ButtonPill from "../ButtonPill";
import { primeiroDiaMes, ultimoDiaMes } from "../../Utils/Datas";

const MESES = [
  "Jan",
  "Fev",
  "Mar",
  "Abr",
  "Mai",
  "Jun",
  "Jul",
  "Ago",
  "Set",
  "Out",
  "Nov",
  "Dez",
];

interface SeletorTransacaoProps extends BaseSeletorProps {
  variant?: "dashboard" | "table";
}

const SeletorTransacao = ({
  mesSelecionado,
  handle,
  filtros,
  variant = "table",
}: SeletorTransacaoProps) => {
  const [isSelecting, setIsSelecting] = useState(false);

  const { onNextMonth, onNextYear, onPrevMonth, onPrevYear } = handle;
  const { onSelectMonth, aplicarPeriodo } = filtros;

  const hoje = new Date();
  const isMesAtual =
    mesSelecionado.getFullYear() === hoje.getFullYear() &&
    mesSelecionado.getMonth() === hoje.getMonth();

  const irParaMesAtual = () => {
    aplicarPeriodo(primeiroDiaMes(hoje), ultimoDiaMes(hoje));
    setIsSelecting(false);
  };

  return (
    <SeletorSection
      isSelecting={isSelecting}
      page={variant === "dashboard" ? "default" : "transacoes"}
      positionTitle={variant === "dashboard" ? "space-between" : "center"}
    >
      <div className="selector-bar">
        {variant === "dashboard" && (
          <div className="period-context">
            <span className="period-label">Período do painel</span>
            <p className="period-hint">
              Receita, Despesa, Balanço e gráficos mensais
            </p>
          </div>
        )}

        <div className="title-mes">
          <Button
            className="prev"
            padding="small"
            type="button"
            variant="ghost"
            icon="left"
            aria-label={isSelecting ? "Ano anterior" : "Mês anterior"}
            title={isSelecting ? "Ano anterior" : "Mês anterior"}
            onClick={isSelecting ? onPrevYear : onPrevMonth}
          />

          <button
            type="button"
            className={`month-trigger ${isSelecting ? "is-open" : ""}`}
            aria-expanded={isSelecting}
            onClick={() => setIsSelecting((prev) => !prev)}
          >
            <FontAwesomeIcon
              icon={faCalendarDays}
              className="calendar-icon"
              aria-hidden="true"
            />
            <span className="tabular-nums">
              {isSelecting ? (
                mesSelecionado.getFullYear()
              ) : (
                <>
                  <strong>
                    {mesSelecionado.toLocaleString("pt-BR", { month: "long" })}
                  </strong>{" "}
                  de {mesSelecionado.getFullYear()}
                </>
              )}
            </span>
            <FontAwesomeIcon
              icon={faChevronDown}
              className="chevron-icon"
              aria-hidden="true"
            />
          </button>

          <Button
            className="next"
            padding="small"
            type="button"
            variant="ghost"
            icon="right"
            aria-label={isSelecting ? "Próximo ano" : "Próximo mês"}
            title={isSelecting ? "Próximo ano" : "Próximo mês"}
            onClick={isSelecting ? onNextYear : onNextMonth}
          />

          {!isMesAtual && (
            <Button
              className="current-month-btn"
              padding="small"
              type="button"
              variant="secondary"
              onClick={irParaMesAtual}
            >
              Mês atual
            </Button>
          )}
        </div>
      </div>

      <div className="month-container" aria-hidden={!isSelecting}>
        {MESES.map((m, i) => (
          <ButtonPill
            className={`months ${mesSelecionado.getMonth() === i ? "is-active" : ""}`}
            aria-pressed={mesSelecionado.getMonth() === i}
            tabIndex={isSelecting ? 0 : -1}
            key={m}
            onClick={() => {
              onSelectMonth(i);
              setIsSelecting(false);
            }}
          >
            {m}
          </ButtonPill>
        ))}
      </div>
    </SeletorSection>
  );
};

export default SeletorTransacao;
