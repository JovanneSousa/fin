import { useEffect, useMemo } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRotateRight } from "@fortawesome/free-solid-svg-icons";
import { CardIconBadge, CardStyled } from "./styles";
import { tiposCard } from "../../Utils";
import { usePrivacy } from "../../contexts/Privacy/usePrivacy";
import { cardConfig } from "./CardConfig";
import useTransactions from "../../Hooks/useTransactions";
import SkeletonCustom from "../SkeletonCustom";
import Button from "../Button";

interface CardProps {
  type: number;
}

const CardCategories = ({ type }: CardProps) => {
  const { formatMoney } = usePrivacy();
  const {
    itemsPeriodo: {
      itemsFiltrados: items,
      statusPeriodo,
      startDate,
      endDate,
    },
    saldoTotal,
    balanceSummary,
    statusSaldoTotal,
    buscaSaldoTotal,
    fetchPeriodo,
  } = useTransactions();

  useEffect(() => {
    if (type === tiposCard.saldoAtual && statusSaldoTotal === "idle") {
      buscaSaldoTotal();
    }
  }, [type, statusSaldoTotal, buscaSaldoTotal]);

  const valorTotal = useMemo(() => {
    let receita = 0;
    let despesa = 0;

    for (const item of items) {
      if (item.type === 0) receita += item.valor;
      if (item.type === 1) despesa += item.valor;
    }

    if (type === tiposCard.saldoAtual) return saldoTotal ?? 0;
    if (type === tiposCard.balanco) return receita - despesa;

    return type === 0 ? receita : despesa;
  }, [items, type, saldoTotal]);

  const config = cardConfig[type as keyof typeof cardConfig];

  const isSaldoCard = type === tiposCard.saldoAtual;
  const isLoadingCard = isSaldoCard
    ? statusSaldoTotal === "loading" ||
      (statusSaldoTotal === "idle" && saldoTotal === null)
    : statusPeriodo === "loading";
  const isFailedCard = isSaldoCard
    ? statusSaldoTotal === "failed" && saldoTotal === null
    : statusPeriodo === "failed";
  const isReadyCard = isSaldoCard
    ? statusSaldoTotal === "succeeded" || saldoTotal !== null
    : statusPeriodo === "succeeded";

  const handleRetry = () => {
    if (isSaldoCard) {
      buscaSaldoTotal();
      return;
    }
    if (startDate && endDate) {
      fetchPeriodo(startDate, endDate);
    }
  };

  return (
    <CardStyled
      $isPrimary={config.isPrimary}
      $tone={config.tone}
      className={`${config.className}${config.isPrimary ? " is-primary" : ""}`}
    >
      {isLoadingCard && (
        <div
          className="card-skeleton"
          aria-busy="true"
          aria-label="Carregando indicador"
        >
          <div className="card-header-row">
            <div className="card-meta skeleton-meta">
              <SkeletonCustom altura="14px" largura="72%" />
              <SkeletonCustom
                altura="16px"
                largura="56px"
                borderRadius="var(--radius-pill)"
              />
            </div>
            <div className="skeleton-icon">
              <SkeletonCustom
                altura="100%"
                largura="100%"
                borderRadius="var(--radius-md)"
              />
            </div>
          </div>
          <SkeletonCustom altura="24px" largura="65%" />
        </div>
      )}

      {!isLoadingCard && isFailedCard && (
        <div className="card-error" role="alert">
          <div className="card-top">
            <p className="card-title">{config.title}</p>
            <span className="card-scope">{config.scopeLabel}</span>
          </div>
          <p className="error-text">Erro ao carregar</p>
          <Button
            className="retry-btn"
            variant="ghost"
            padding="small"
            type="button"
            onClick={handleRetry}
          >
            <FontAwesomeIcon icon={faRotateRight} aria-hidden="true" />
            <span>Tentar novamente</span>
          </Button>
        </div>
      )}

      {!isLoadingCard && !isFailedCard && isReadyCard && (
        <>
          <div className="card-header-row">
            <div className="card-meta">
              <p className="card-title">{config.title}</p>
              <span className="card-scope">{config.scopeLabel}</span>
            </div>
            <CardIconBadge $tone={config.tone} aria-hidden="true">
              <FontAwesomeIcon icon={config.icon} />
            </CardIconBadge>
          </div>
          <p className="valor tabular-nums">{formatMoney(valorTotal)}</p>
          {isSaldoCard &&
            balanceSummary &&
            balanceSummary.realBalance === valorTotal &&
            (balanceSummary.pendingIncome > 0 ||
              balanceSummary.pendingExpense > 0) && (
              <span className="card-scope tabular-nums">
                Previsto: {formatMoney(balanceSummary.projectedBalance)}
              </span>
            )}
        </>
      )}
    </CardStyled>
  );
};

export default CardCategories;
