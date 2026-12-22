import { createContext } from "react";
import { formatCurrency } from "../../Utils";

export interface PrivacyContextValue {
  hideValues: boolean;
  togglePrivacy: () => void;
  formatMoney: (value: number) => string;
}

export const PrivacyContext = createContext<PrivacyContextValue>({
  hideValues: false,
  togglePrivacy: () => {},
  formatMoney: (value: number) => formatCurrency(value),
});
