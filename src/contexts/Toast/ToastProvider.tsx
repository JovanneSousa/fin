import { useCallback, useRef, useState, type PropsWithChildren } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleCheck,
  faCircleExclamation,
  faCircleInfo,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import {
  ToastContext,
  type ToastItem,
  type ToastTone,
} from "./ToastContext";
import { ToastCard, ToastStack } from "./styles";

const DURATIONS: Record<ToastTone, number> = {
  success: 3800,
  info: 4500,
  error: 6000,
};

export const ToastProvider = ({ children }: PropsWithChildren) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(
    new Map(),
  );

  const dismissToast = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (tone: ToastTone, message: string) => {
      const clean = message.trim();
      if (!clean) return;

      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, tone, message: clean }]);

      const timer = setTimeout(() => {
        dismissToast(id);
      }, DURATIONS[tone]);
      timersRef.current.set(id, timer);
    },
    [dismissToast],
  );

  const showSuccess = useCallback(
    (message: string) => pushToast("success", message),
    [pushToast],
  );
  const showError = useCallback(
    (message: string) => pushToast("error", message),
    [pushToast],
  );
  const showInfo = useCallback(
    (message: string) => pushToast("info", message),
    [pushToast],
  );

  return (
    <ToastContext.Provider
      value={{ showSuccess, showError, showInfo, dismissToast }}
    >
      {children}
      {toasts.length > 0 && (
        <ToastStack aria-label="Notificações">
          {toasts.map((toast) => (
            <ToastCard
              key={toast.id}
              $tone={toast.tone}
              role={toast.tone === "error" ? "alert" : "status"}
              aria-live={toast.tone === "error" ? "assertive" : "polite"}
            >
              <FontAwesomeIcon
                className="toast-icon"
                icon={
                  toast.tone === "success"
                    ? faCircleCheck
                    : toast.tone === "error"
                      ? faCircleExclamation
                      : faCircleInfo
                }
                aria-hidden="true"
              />
              <span className="toast-msg">{toast.message}</span>
              <button
                type="button"
                className="toast-close"
                aria-label="Fechar notificação"
                onClick={() => dismissToast(toast.id)}
              >
                <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
              </button>
            </ToastCard>
          ))}
        </ToastStack>
      )}
    </ToastContext.Provider>
  );
};
