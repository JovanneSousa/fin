import { useCallback, useMemo, useState, type PropsWithChildren } from "react";
import { formatCurrency } from "../../Utils";
import { PrivacyContext } from "./PrivacyContext";

const STORAGE_KEY = "fin_privacy_mode";

export const PrivacyProvider = ({ children }: PropsWithChildren) => {
  const [hideValues, setHideValues] = useState<boolean>(() => {
    try {
      return typeof window !== "undefined" && localStorage.getItem(STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  });

  const togglePrivacy = useCallback(() => {
    setHideValues((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_KEY, String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const formatMoney = useCallback(
    (value: number) => (hideValues ? "R$ •••••" : formatCurrency(value)),
    [hideValues],
  );

  const ctx = useMemo(
    () => ({ hideValues, togglePrivacy, formatMoney }),
    [hideValues, togglePrivacy, formatMoney],
  );

  return <PrivacyContext.Provider value={ctx}>{children}</PrivacyContext.Provider>;
};
