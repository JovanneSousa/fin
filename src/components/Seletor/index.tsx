import SeletorTransacao from "./SeletorTransacao";
import { ComparativoSeletor } from "./ComparativoSeletor";
import useTransactions from "../../Hooks/useTransactions";

export type BaseSeletorProps = {
  mesSelecionado: Date;

  handle: {
    onPrevMonth: () => void;
    onNextMonth: () => void;
    onPrevYear: () => void;
    onNextYear: () => void;
  };

  filtros: {
    onSelectMonth: (month: number) => void;
    aplicarPeriodo: (inicio: Date, fim: Date) => void;
    aplicarPeriodoComparativo: (qtdMeses: number) => void;
  };

  itemsPeriodoComparativo: {
    qtdMeses: number;
  };
};

interface SeletorProps {
  page: "main" | "transacoes" | "comparativo";
}

const Seletor = ({ page }: SeletorProps) => {
  const seletor = useTransactions();

  if (page === "main") {
    return <SeletorTransacao {...seletor} variant="dashboard" />;
  }

  if (page === "transacoes") {
    return <SeletorTransacao {...seletor} variant="table" />;
  }

  return <ComparativoSeletor {...seletor} />;
};

export default Seletor;
