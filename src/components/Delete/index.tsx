import { useState } from "react";
import { useDispatch } from "react-redux";
import {
  deleteTransactions,
  type Transacao,
} from "../../Store/reducers/transactions";
import { useToast } from "../../contexts/Toast/useToast";
import Button from "../Button";
import { type AppDispatch } from "../../Store";
import { DeleteSection } from "./styles";

interface DeleteProps {
  item: Transacao | null;
  onClose: () => void;
}

const Delete = ({ item, onClose }: DeleteProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const { showSuccess, showError } = useToast();
  const [deleting, setDeleting] = useState(false);

  const handleConfirmDelete = async () => {
    if (!item?.id) return;
    setDeleting(true);
    try {
      const res = await dispatch(deleteTransactions(item.id));
      if (deleteTransactions.fulfilled.match(res)) {
        showSuccess("Transação excluída com sucesso.");
        onClose();
      } else {
        showError(res.payload ?? "Não foi possível excluir a transação.");
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DeleteSection>
      {item && (
        <>
          <p className="title-delete">Deseja excluir a transação:</p>
          <p className="desp-name">{item.titulo}?</p>
          <div className="button-container">
            <Button
              type="button"
              onClick={onClose}
              variant="secondary"
              padding="small"
              disabled={deleting}
            >
              Cancelar
            </Button>
            <Button
              variant="danger"
              padding="small"
              type="button"
              disabled={deleting}
              onClick={() => void handleConfirmDelete()}
            >
              {deleting ? "Excluindo..." : "Excluir"}
            </Button>
          </div>
        </>
      )}
    </DeleteSection>
  );
};

export default Delete;
