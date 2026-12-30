import type { WalletType } from "../../Store/reducers/wallets";

export const WALLET_TYPE_LABELS: Record<WalletType, string> = {
  0: "Conta Corrente",
  1: "Dinheiro",
  2: "Poupança",
  3: "Conta Digital / Pagamento",
  4: "Vale Refeição / Alimentação",
  5: "Investimentos",
};
