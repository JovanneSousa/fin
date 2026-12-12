import "react-loading-skeleton/dist/skeleton.css";
import { LegendItemStyled } from "./styles";
import { formatCurrency } from "../../../Utils";
import SkeletonCustom from "../../SkeletonCustom";

type LegendItemProps = {
  label: string;
  value?: number;
  loading?: boolean;
  className?: string;
};

const LegendaItem = ({ label, loading, value, className }: LegendItemProps) => {
  return (
    <LegendItemStyled>
      <p>{label}</p>
      <span className={`tabular-nums ${className ?? ""}`}>
        {loading ? (
          <SkeletonCustom altura="18px" largura="84px" />
        ) : (
          formatCurrency(value ?? 0)
        )}
      </span>
    </LegendItemStyled>
  );
};

export default LegendaItem;
