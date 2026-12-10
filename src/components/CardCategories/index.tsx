import { useEffect, useMemo } from "react";
import { CardStyled } from "./styles";
import { formatCurrency, tiposCard } from "../../Utils";
import { cardConfig } from "./CardConfig";
import useTransactions from "../../Hooks/useTransactions";
import SkeletonCustom from "../SkeletonCustom";
import { IconBox } from "../../styles/utilStyles";

interface CardProps {
  type: number;
}

const CardCategories = ({ type }: CardProps) => {
  const {
    itemsPeriodo: { itemsFiltrados: items, statusPeriodo },
    saldoTotal,
    statusSaldoTotal,
    buscaSaldoTotal,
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

  const config = cardConfig[type];

  const LoaderCard = (
    <>
      <div className="content">
        <div>
          <SkeletonCustom />
        </div>
        <SkeletonCustom className="valor" />
      </div>
      <SkeletonCustom circle={true} />
    </>
  );

  const isSaldoCard = type === tiposCard.saldoAtual;
  const isLoadingCard = isSaldoCard
    ? statusSaldoTotal === "loading" ||
      (statusSaldoTotal === "idle" && saldoTotal === null)
    : statusPeriodo === "loading";
  const isReadyCard = isSaldoCard
    ? statusSaldoTotal === "succeeded" ||
      statusSaldoTotal === "failed" ||
      saldoTotal !== null
    : statusPeriodo === "succeeded";

  return (
    <CardStyled className={`${config.className} shadow`}>
      {isLoadingCard && LoaderCard}
      {!isLoadingCard && isReadyCard && (
        <>
          <div className="content">
            <p>{config.title}</p>
            <p className="valor">{formatCurrency(valorTotal)}</p>
          </div>
          <IconBox color={config.color}>{config.icon}</IconBox>
        </>
      )}
    </CardStyled>
  );
};

export default CardCategories;
