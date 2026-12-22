import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheck,
  faEllipsisVertical,
  faPenToSquare,
  faRotateLeft,
  faTrashCan,
} from "@fortawesome/free-solid-svg-icons";
import { TransactionType } from "../../Utils/Enums/Transacao";
import type { Transacao } from "../../Store/reducers/transactions";
import useIsMobile from "../../Hooks/useIsMobile";
import {
  RowActionButton,
  RowMenuItem,
  RowMenuPopover,
  RowSheetBackdrop,
  RowSheetHeader,
  RowSheetPanel,
} from "./styles";

interface TransactionRowActionsProps {
  item: Transacao;
  settling: boolean;
  onSettle: (item: Transacao) => void;
  onRefund: (item: Transacao) => void;
  onEdit: (id: string) => void;
  onDelete: (item: Transacao) => void;
}

const MENU_ESTIMATED_HEIGHT = 168;

const TransactionRowActions = ({
  item,
  settling,
  onSettle,
  onRefund,
  onEdit,
  onDelete,
}: TransactionRowActionsProps) => {
  const isMobile = useIsMobile();
  const [menuStyle, setMenuStyle] = useState<CSSProperties | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const isOpen = isMobile ? sheetOpen : menuStyle !== null;
  const canRefund =
    item.type === TransactionType.Despesa && (item.nature ?? 1) === 1;

  const close = () => {
    setMenuStyle(null);
    setSheetOpen(false);
  };

  const toggle = () => {
    if (isOpen) return close();
    if (isMobile) {
      setSheetOpen(true);
      return;
    }
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const right = window.innerWidth - rect.right;
    const fitsBelow =
      rect.bottom + MENU_ESTIMATED_HEIGHT < window.innerHeight - 8;
    setMenuStyle(
      fitsBelow
        ? { top: rect.bottom + 4, right }
        : { bottom: window.innerHeight - rect.top + 4, right },
    );
  };

  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (isMobile) return;
      const target = e.target as Node;
      if (
        menuRef.current?.contains(target) ||
        triggerRef.current?.contains(target)
      )
        return;
      setMenuStyle(null);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuStyle(null);
        setSheetOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onViewportChange = () => {
      if (!isMobile) setMenuStyle(null);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onViewportChange);
    window.addEventListener("scroll", onViewportChange, true);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onViewportChange);
      window.removeEventListener("scroll", onViewportChange, true);
    };
  }, [isOpen, isMobile]);

  const run = (action: () => void) => {
    close();
    action();
  };

  const menuItems = (
    <>
      {isMobile && item.status === 0 && (
        <RowMenuItem
          type="button"
          role="menuitem"
          disabled={settling}
          onClick={() => run(() => onSettle(item))}
        >
          <FontAwesomeIcon icon={faCheck} aria-hidden="true" />
          Dar baixa
        </RowMenuItem>
      )}
      <RowMenuItem
        type="button"
        role="menuitem"
        onClick={() => run(() => onEdit(item.id!))}
      >
        <FontAwesomeIcon icon={faPenToSquare} aria-hidden="true" />
        Editar
      </RowMenuItem>
      {canRefund && (
        <RowMenuItem
          type="button"
          role="menuitem"
          onClick={() => run(() => onRefund(item))}
        >
          <FontAwesomeIcon icon={faRotateLeft} aria-hidden="true" />
          Estornar
        </RowMenuItem>
      )}
      <RowMenuItem
        type="button"
        role="menuitem"
        $danger
        onClick={() => run(() => onDelete(item))}
      >
        <FontAwesomeIcon icon={faTrashCan} aria-hidden="true" />
        Excluir
      </RowMenuItem>
    </>
  );

  return (
    <div className="button-container row-actions">
      {!isMobile && item.status === 0 && (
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
      <RowActionButton
        ref={triggerRef}
        type="button"
        $tone="edit"
        aria-label={`Mais ações para ${item.titulo}`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        title="Mais ações"
        onClick={toggle}
      >
        <FontAwesomeIcon icon={faEllipsisVertical} aria-hidden="true" />
      </RowActionButton>

      {isOpen &&
        createPortal(
          isMobile ? (
            <RowSheetBackdrop onClick={close}>
              <RowSheetPanel
                ref={menuRef}
                role="menu"
                aria-label={`Ações de ${item.titulo}`}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="sheet-handle" aria-hidden="true" />
                <RowSheetHeader>{item.titulo}</RowSheetHeader>
                {menuItems}
              </RowSheetPanel>
            </RowSheetBackdrop>
          ) : (
            <RowMenuPopover
              ref={menuRef}
              role="menu"
              aria-label={`Ações de ${item.titulo}`}
              style={menuStyle ?? undefined}
            >
              {menuItems}
            </RowMenuPopover>
          ),
          document.body,
        )}
    </div>
  );
};

export default TransactionRowActions;
