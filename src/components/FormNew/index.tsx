import { NewSection } from "./styles";
import FormCategoria from "./FormCategoria";
import FormDespesa from "./FormDespesa";
import FormReceita from "./FormReceita";
import EditCategory from "./EditCategory";
import EditTransaction from "./EditTransaction";

interface FormNewProps {
  typeForm:
    | "receita"
    | "despesa"
    | "categoria"
    | "editCategoria"
    | "editTransacao";
  onClose: () => void;
}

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

  return (
    <NewSection>
      <div className="padding">{Form[typeForm]}</div>
    </NewSection>
  );
};

export default FormNew;
