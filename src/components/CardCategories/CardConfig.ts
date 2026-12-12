import {
  faArrowTrendDown,
  faArrowTrendUp,
  faScaleBalanced,
  faWallet,
} from "@fortawesome/free-solid-svg-icons";
import { tiposCard } from "../../Utils";

export type CardTone = "income" | "expense" | "balance";

export const cardConfig = {
  [tiposCard.receita]: {
    title: "Receita",
    scopeLabel: "No período",
    className: "receita",
    tone: "income" as CardTone,
    icon: faArrowTrendUp,
    isPrimary: false,
  },
  [tiposCard.despesa]: {
    title: "Despesa",
    scopeLabel: "No período",
    className: "despesa",
    tone: "expense" as CardTone,
    icon: faArrowTrendDown,
    isPrimary: false,
  },
  [tiposCard.saldoAtual]: {
    title: "Saldo Atual",
    scopeLabel: "Acumulado",
    className: "saldo",
    tone: "balance" as CardTone,
    icon: faWallet,
    isPrimary: true,
  },
  [tiposCard.balanco]: {
    title: "Balanço mensal",
    scopeLabel: "No período",
    className: "balanco",
    tone: "balance" as CardTone,
    icon: faScaleBalanced,
    isPrimary: false,
  },
} as const;
