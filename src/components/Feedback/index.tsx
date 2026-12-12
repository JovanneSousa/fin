import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleCheck, faCompass } from "@fortawesome/free-regular-svg-icons";
import { faCircleXmark } from "@fortawesome/free-solid-svg-icons";
import { ContainerFeedback, ProgressBar } from "./styles";
import { useDispatch } from "react-redux";
import { type AppDispatch } from "../../Store";
import { useEffect, useMemo, useState } from "react";
import {
  clearError as clearErrorCategories,
  limpaCreate,
  limpaDelete,
  limpaUpdate,
} from "../../Store/reducers/categories";
import {
  limpaCreateError,
  limpaGetPeriodoSelecionado,
  limpaPeriodoComparativo,
  limpaUpdateError,
} from "../../Store/reducers/transactions";
import Button from "../Button";

type FeedbackProps = {
  success?: string;
  error?: string | null;
  info?: string;
  noButton?: boolean;
  type?: "form" | "default";
  typeMessage?: FeedbackMessageType;
  className?: string;
};

export type FeedbackMessageType = {
  transactions?: "create" | "fetch" | "fetchComparativo" | "update";
  categorys?: "create" | "update" | "delete";
};

export const Feedback = ({
  info,
  error,
  success,
  noButton = false,
  type = "default",
  typeMessage,
  className,
}: FeedbackProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const duration = success ? 3000 : error ? 5000 : 10000;
  const [progress, setProgress] = useState(100);

  const tone: "success" | "info" | "error" = success
    ? "success"
    : info
      ? "info"
      : "error";

  const limpaMensagem = useMemo(
    () => ({
      transactions: {
        create: limpaCreateError,
        update: limpaUpdateError,
        fetch: limpaGetPeriodoSelecionado,
        fetchComparativo: limpaPeriodoComparativo,
      },
      categorys: {
        create: limpaCreate,
        fetch: clearErrorCategories,
        update: limpaUpdate,
        delete: limpaDelete,
      },
    }),
    [],
  );

  const limpaMensagens = () => {
    if (typeMessage) {
      if (typeMessage.transactions) {
        dispatch(limpaMensagem.transactions[typeMessage.transactions]());
      }

      if (typeMessage.categorys) {
        dispatch(limpaMensagem.categorys[typeMessage.categorys]());
      }
    }
  };

  useEffect(() => {
    if (success || error) {
      const interval = 50;
      const step = (interval / duration) * 100;

      const timer = setInterval(() => {
        setProgress((prev) => Math.max(prev - step, 0));
      }, interval);

      return () => clearInterval(timer);
    }
  }, [success, error, duration]);

  useEffect(() => {
    if (progress === 0 && typeMessage != null) {
      if (typeMessage.transactions) {
        dispatch(limpaMensagem.transactions[typeMessage.transactions]());
      }

      if (typeMessage.categorys) {
        dispatch(limpaMensagem.categorys[typeMessage.categorys]());
      }
    }
  }, [progress, dispatch, typeMessage, limpaMensagem]);

  const iconDef =
    tone === "success"
      ? faCircleCheck
      : tone === "info"
        ? faCompass
        : faCircleXmark;

  const message = success ?? info ?? error;

  return (
    <ContainerFeedback
      $variant={type}
      $tone={tone}
      role={tone === "error" ? "alert" : "status"}
      aria-live={tone === "error" ? "assertive" : "polite"}
      className={className}
    >
      <div className="feedback-body">
        <FontAwesomeIcon
          className={`feedback-icon ${tone}`}
          size={type === "form" ? "lg" : "2x"}
          icon={iconDef}
          aria-hidden="true"
        />
        <span className={`feedback-message ${tone}`}>{message}</span>
        {!noButton && (
          <Button
            className="feedback-close"
            variant="ghost"
            padding="small"
            type="button"
            aria-label="Fechar aviso"
            title="Fechar aviso"
            onClick={limpaMensagens}
            icon="close"
          />
        )}
      </div>

      {(success || error) && !noButton ? (
        <ProgressBar progress={progress} type={success ? "success" : "error"} />
      ) : null}
    </ContainerFeedback>
  );
};

export default Feedback;
