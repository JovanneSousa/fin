import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheck,
  faPenToSquare,
  faRotateLeft,
  faTrashCan,
} from "@fortawesome/free-solid-svg-icons";
import { TransactionType } from "../../Utils/Enums/Transacao";
import type { Transacao } from "../../Store/reducers/transactions";
import { RowActionButton } from "./styles";

interface TransactionRowActionsProps {
  item: Transacao;
  settling: boolean;
  onSettle: (item: Transacao) => void;
  onRefund: (item: Transacao) => void;
  onEdit: (id: string) => void;
  onDelete: (item: Transacao) => void;
}

const TransactionRowActions = ({
  item,
  settling,
  onSettle,
  onRefund,
  onEdit,
  onDelete,
}: TransactionRowActionsProps) => (
  <div className="button-container">
    {item.status === 0 && (
      <RowActionButton
        type="button"
        $tone="settle"
        disabled={settling}
        aria-label={`Dar baixa em ${item.titulo}`}
        title="Dar baixa"
        onClick={() => onSettle(item)}
      >
        <FontAwesomeIcon icon={faCheck} aria-hidden="true" />
      </RowActionButton>
    )}
    {item.type === TransactionType.Despesa && (item.nature ?? 1) === 1 && (
      <RowActionButton
        type="button"
        $tone="refund"
        aria-label={`Estornar ${item.titulo}`}
        title="Estornar despesa"
        onClick={() => onRefund(item)}
      >
        <FontAwesomeIcon icon={faRotateLeft} aria-hidden="true" />
      </RowActionButton>
    )}
    <RowActionButton
      type="button"
      $tone="edit"
      aria-label={`Editar transação ${item.titulo}`}
      title="Editar transação"
      onClick={() => onEdit(item.id!)}
    >
      <FontAwesomeIcon icon={faPenToSquare} aria-hidden="true" />
    </RowActionButton>
    <RowActionButton
      type="button"
      $tone="delete"
      aria-label={`Excluir transação ${item.titulo}`}
      title="Excluir transação"
      onClick={() => onDelete(item)}
    >
      <FontAwesomeIcon icon={faTrashCan} aria-hidden="true" />
    </RowActionButton>
  </div>
);

export default TransactionRowActions;
