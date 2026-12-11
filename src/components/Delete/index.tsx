import { useDispatch } from "react-redux";
import {
  deleteTransactions,
  type Transacao,
} from "../../Store/reducers/transactions";
import Button from "../Button";
import { type AppDispatch } from "../../Store";
import { DeleteSection } from "./styles";

interface DeleteProps {
  item: Transacao | null;
  onClose: () => void;
}

const Delete = ({ item, onClose }: DeleteProps) => {
  const dispatch = useDispatch<AppDispatch>();

  return (
    <DeleteSection>
      {item && (
        <>
          <p className="title-delete">Deseja excluir a transação:</p>
          <p className="desp-name">{item.titulo} ?</p>
          <div className="button-container">
            <Button
              type="button"
              onClick={onClose}
              variant="secondary"
              padding="small"
            >
              Cancelar
            </Button>
            <Button
              variant="danger"
              padding="small"
              type="button"
              onClick={() => {
                dispatch(deleteTransactions(item.id!));
                onClose();
              }}
            >
              Excluir
            </Button>
          </div>
        </>
      )}
    </DeleteSection>
  );
};

export default Delete;
