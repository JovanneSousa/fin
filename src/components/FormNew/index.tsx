import { NewSection } from "./styles";
import Loader from "../Loader";
import Feedback, { type FeedbackMessageType } from "../Feedback";
import FormCategoria from "./FormCategoria";
import FormDespesa from "./FormDespesa";
import FormReceita from "./FormReceita";
import EditCategory from "./EditCategory";
import EditTransaction from "./EditTransaction";
import useTransactions from "../../Hooks/useTransactions";
import useCategory from "../../Hooks/useCategory";

interface FormNewProps {
  typeForm:
    | "receita"
    | "despesa"
    | "categoria"
    | "editCategoria"
    | "editTransacao";
  onClose: () => void;
}

type StateType = {
  state: {
    status: "failed" | "succeeded" | "loading" | "idle";
    error: string | null;
    success?: string | null;
  };
  typeMessage: FeedbackMessageType;
};

export interface ChildrenFormProps {
  size: "small" | "default";
}

const FormNew = ({ typeForm, onClose }: FormNewProps) => {
  const tamanhoForm = "small";
  const Form = {
    categoria: <FormCategoria />,
    despesa: <FormDespesa size={tamanhoForm} />,
    receita: <FormReceita size={tamanhoForm} />,
    editCategoria: <EditCategory onClose={onClose} />,
    editTransacao: <EditTransaction onClose={onClose} />,
  };
  const { itemById, transacaoCreate, transacaoUpdate } = useTransactions();
  const { itemById: categoriaPorId, atualizaCategoria, create } = useCategory();

  const statusesWhitoutSuccess: StateType[] = [
    { state: itemById, typeMessage: { transactions: "fetch" } },
    { state: categoriaPorId, typeMessage: { transactions: "update" } },
  ];

  const statusesWhithSuccess: StateType[] = [
    { state: transacaoCreate, typeMessage: { transactions: "create" } },
    { state: transacaoUpdate, typeMessage: { transactions: "update" } },
    { state: atualizaCategoria, typeMessage: { categorys: "update" } },
    { state: create, typeMessage: { categorys: "create" } },
  ];

  const statuses = [...statusesWhithSuccess, ...statusesWhitoutSuccess];

  const isError = statuses.some((s) => s.state.status == "failed");
  const errorStatus = statuses.find((s) => s.state.status == "failed");
  const errorMessage = statuses.find((s) => s.state.error)?.state.error;

  const isSuccess = statusesWhithSuccess.some(
    (s) => s.state.status == "succeeded",
  );
  const successStatus = statuses.find((s) => s.state.status == "succeeded");
  const successMessage = statusesWhithSuccess.find((s) => s.state.success)
    ?.state.success;

  const isLoading = statuses.some((s) => s.state.status == "loading");

  const tipoMensagem: FeedbackMessageType | undefined =
    errorStatus?.typeMessage ?? successStatus?.typeMessage;

  // Todos os formulários gerenciam feedback padronizado via Toast (sucesso) + erro inline + LoadingLocker,
  // evitando banners residuais entre aberturas de modais diferentes.
  const usesOwnFeedback =
    typeForm === "despesa" ||
    typeForm === "receita" ||
    typeForm === "editTransacao" ||
    typeForm === "categoria" ||
    typeForm === "editCategoria";

  return (
    <NewSection>
      <div className="padding">
        {!usesOwnFeedback &&
          (isError ? (
            <Feedback
              typeMessage={tipoMensagem}
              type="form"
              error={errorMessage}
            />
          ) : isSuccess ? (
            <Feedback
              typeMessage={tipoMensagem}
              type="form"
              success={successMessage!}
            />
          ) : (
            isLoading && <Loader type="form" />
          ))}

        {Form[typeForm]}
      </div>
    </NewSection>
  );
};

export default FormNew;
