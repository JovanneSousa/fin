import { useContext } from "react";
import { ToastContext, type ToastContextValue } from "./ToastContext";

const noopToast: ToastContextValue = {
  showSuccess: () => {},
  showError: () => {},
  showInfo: () => {},
  dismissToast: () => {},
};

export const useToast = (): ToastContextValue =>
  useContext(ToastContext) ?? noopToast;

export default useToast;
