import { useEffect, useMemo } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCaretDown,
  faCaretUp,
  faRotateRight,
} from "@fortawesome/free-solid-svg-icons";
import { CardIconBadge, CardStyled } from "./styles";
import { tiposCard } from "../../Utils";
import {
  TransactionNature,
  TransactionStatus,
  TransactionType,
} from "../../Utils/Enums/Transacao";
import { usePrivacy } from "../../contexts/Privacy/usePrivacy";
import { cardConfig } from "./CardConfig";
import useTransactions from "../../Hooks/useTransactions";
import SkeletonCustom from "../SkeletonCustom";
import Button from "../Button";

interface CardProps {
  type: number;
}

const CardCategories = ({ type }: CardProps) => {
  const { formatMoney, hideValues } = usePrivacy();
  const {
    itemsPeriodo: {
      itemsFiltrados: items,
      statusPeriodo,
      startDate,
      endDate,
    },
    itemsPeriodoComparativo: { itemsComparativo, statusComparativo },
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
      if (item.status === TransactionStatus.Cancelled) continue;
      if (
        item.nature === TransactionNature.Transfer ||
        item.nature === TransactionNature.InvoiceSettlement
      ) {
        continue;
      }
      if (item.nature === TransactionNature.Refund) {
        despesa -= item.valor;
        continue;
      }
      if (item.type === TransactionType.Renda) receita += item.valor;
      if (item.type === TransactionType.Despesa) despesa += item.valor;
    }

    if (type === tiposCard.saldoAtual) return saldoTotal ?? 0;
    if (type === tiposCard.balanco) return receita - despesa;

    return type === 0 ? receita : despesa;
  }, [items, type, saldoTotal]);

  const variacaoMensal = useMemo(() => {
    if (
      type === tiposCard.saldoAtual ||
      statusComparativo !== "succeeded" ||
      itemsComparativo.length < 2
    ) {
      return null;
    }

    const ordered = [...itemsComparativo].sort(
      (a, b) => new Date(a.mes).getTime() - new Date(b.mes).getTime(),
    );
    const anterior = ordered[ordered.length - 2];
    const atual = ordered[ordered.length - 1];

    const getVal = (m: typeof atual) => {
      if (type === tiposCard.receita) return m.receita;
      if (type === tiposCard.despesa) return m.despesa;
      return m.receita - m.despesa;
    };

    const prev = getVal(anterior);
    const curr = getVal(atual);
    if (Math.abs(prev) < 0.01) return null;

    const pct = Math.round(((curr - prev) / Math.abs(prev)) * 100);
    if (pct === 0) return null;

    const up = pct > 0;
    const isPositive = type === tiposCard.despesa ? !up : up;
    return {
      pct: Math.abs(pct),
      up,
      isPositive,
    };
  }, [itemsComparativo, statusComparativo, type]);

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
          {!hideValues && variacaoMensal && (
            <span
              className={`kpi-delta tabular-nums ${variacaoMensal.isPositive ? "is-positive" : "is-negative"}`}
              aria-label={`Variação de ${variacaoMensal.up ? "alta" : "queda"} de ${variacaoMensal.pct}% em relação ao mês anterior`}
            >
              <FontAwesomeIcon
                icon={variacaoMensal.up ? faCaretUp : faCaretDown}
                aria-hidden="true"
              />
              {variacaoMensal.up ? "+" : "−"}
              {variacaoMensal.pct}% vs mês ant.
            </span>
          )}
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
