import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight,
  faRotateRight,
  faTriangleExclamation,
} from "@fortawesome/free-solid-svg-icons";
import useReports from "../../Hooks/useReports";
import { usePrivacy } from "../../contexts/Privacy/usePrivacy";
import { formatCompetenceShort } from "../../Utils/Datas";
import SkeletonCustom from "../SkeletonCustom";
import * as Shared from "../Transacoes/Phase0Styles";
import * as R from "../Reports/styles";

const ExecutiveSummaryStrip = () => {
  const navigate = useNavigate();
  const { formatMoney, hideValues } = usePrivacy();
  const {
    netWorth,
    netWorthStatus,
    health,
    healthStatus,
    forecast,
    forecastStatus,
    loadNetWorth,
    loadHealth,
    loadForecast,
  } = useReports();

  useEffect(() => {
    if (netWorthStatus === "idle") void loadNetWorth(6);
    if (healthStatus === "idle") void loadHealth();
    if (forecastStatus === "idle") void loadForecast(3);
  }, [
    netWorthStatus,
    healthStatus,
    forecastStatus,
    loadNetWorth,
    loadHealth,
    loadForecast,
  ]);

  const isLoadingAll =
    !netWorth &&
    !health &&
    !forecast &&
    (netWorthStatus === "loading" ||
      healthStatus === "loading" ||
      forecastStatus === "loading" ||
      netWorthStatus === "idle");

  const isFailedAll =
    !netWorth &&
    !health &&
    !forecast &&
    netWorthStatus === "failed" &&
    healthStatus === "failed" &&
    forecastStatus === "failed";

  if (isLoadingAll) {
    return (
      <R.ExecutiveStrip aria-busy="true" aria-label="Carregando resumo executivo">
        <SkeletonCustom altura="44px" largura="100%" />
      </R.ExecutiveStrip>
    );
  }

  if (isFailedAll) {
    return (
      <R.ExecutiveStrip role="alert" aria-label="Erro ao carregar resumo executivo">
        <span className="exec-label">
          Não foi possível carregar o resumo patrimonial.
        </span>
        <Shared.SecondaryActionButton
          type="button"
          onClick={() => {
            void loadNetWorth(6);
            void loadHealth();
            void loadForecast(3);
          }}
        >
          <FontAwesomeIcon icon={faRotateRight} aria-hidden="true" />
          Tentar novamente
        </Shared.SecondaryActionButton>
      </R.ExecutiveStrip>
    );
  }

  if (!netWorth && !health && !forecast) return null;

  return (
    <R.ExecutiveStrip aria-label="Resumo executivo patrimonial">
      <R.ExecutiveMetrics>
        {netWorth && (
          <div className="exec-item">
            <span className="exec-label">Patrimônio líquido</span>
            <span className="exec-value">{formatMoney(netWorth.netWorth)}</span>
          </div>
        )}
        {health && (
          <div className="exec-item">
            <span className="exec-label">Taxa de poupança</span>
            <span
              className={`exec-value ${health.savingsRate >= 0 ? "ok" : "risk"}`}
            >
              {hideValues ? "••%" : `${health.savingsRate.toFixed(1)}%`}
            </span>
          </div>
        )}
        {forecast && (
          <div className="exec-item">
            <span className="exec-label">Fluxo (3m)</span>
            <span
              className={`exec-value ${forecast.hasNegativeBalanceRisk ? "risk" : "ok"}`}
            >
              {forecast.hasNegativeBalanceRisk ? (
                <>
                  <FontAwesomeIcon
                    icon={faTriangleExclamation}
                    aria-hidden="true"
                  />{" "}
                  Risco em {formatCompetenceShort(forecast.firstNegativeMonth)}
                </>
              ) : (
                "Saudável"
              )}
            </span>
          </div>
        )}
      </R.ExecutiveMetrics>

      <Shared.SecondaryActionButton
        type="button"
        onClick={() => navigate("/relatorios")}
      >
        Ver relatórios
        <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
      </Shared.SecondaryActionButton>
    </R.ExecutiveStrip>
  );
};

export default ExecutiveSummaryStrip;
