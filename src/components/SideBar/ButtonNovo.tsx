import {
  faArrowTrendDown,
  faArrowTrendUp,
  faTags,
} from "@fortawesome/free-solid-svg-icons";
import Button from "../Button";
import * as S from "./styles";
import useIsMobile from "../../Hooks/useIsMobile";
import useClickOutside from "../../Hooks/useClickOutside";
import { useEffect, useRef, useState } from "react";
import { useFormNew } from "../../contexts/FormNew/useFormNew";
import type { ModalTypes } from "../../contexts/FormNew/FormNewContext";

interface ButtonNovoProps {
  isOpen: boolean;
}

const ButtonNovo = ({ isOpen }: ButtonNovoProps) => {
  const { abreModal } = useFormNew();
  const referencia = useRef<HTMLDivElement | null>(null);
  const isMobile = useIsMobile();

  const [isNewOpen, setIsNewOpen] = useState(false);

  useClickOutside([
    {
      ref: referencia,
      isOpen: isNewOpen,
      onClose: () => setIsNewOpen(false),
    },
  ]);

  useEffect(() => {
    if (!isNewOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsNewOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isNewOpen]);

  const handleOpenModal = (type: ModalTypes) => {
    abreModal(type);
    setIsNewOpen(false);
  };

  const showLabel = !isMobile && isOpen;

  return (
    <S.ButtonContainer>
      <Button
        className={isMobile ? "mobile-fab" : "desktop-new-btn"}
        onClick={() => setIsNewOpen((prev) => !prev)}
        padding="small"
        type="button"
        variant="primary"
        icon="plus"
        aria-label={showLabel ? undefined : "Novo lançamento"}
        aria-haspopup="menu"
        aria-expanded={isNewOpen}
        title="Novo lançamento"
      >
        {showLabel ? "Novo" : null}
      </Button>

      <div
        ref={referencia}
        role="menu"
        aria-label="Opções de novo cadastro"
        className={`menu-novo ${isNewOpen ? "new-active" : ""}`}
      >
        <ul>
          <li role="none">
            <button
              type="button"
              role="menuitem"
              className="menu-novo-item"
              onClick={() => handleOpenModal("despesa")}
            >
              <S.StyledIcon
                color="var(--color-expense)"
                padding="zero"
                icon={faArrowTrendDown}
                aria-hidden="true"
              />
              <span>Despesa</span>
            </button>
          </li>
          <li role="none">
            <button
              type="button"
              role="menuitem"
              className="menu-novo-item"
              onClick={() => handleOpenModal("receita")}
            >
              <S.StyledIcon
                color="var(--color-income)"
                padding="zero"
                icon={faArrowTrendUp}
                aria-hidden="true"
              />
              <span>Receita</span>
            </button>
          </li>
          <li role="none">
            <button
              type="button"
              role="menuitem"
              className="menu-novo-item"
              onClick={() => handleOpenModal("categoria")}
            >
              <S.StyledIcon
                color="var(--color-balance)"
                padding="zero"
                icon={faTags}
                aria-hidden="true"
              />
              <span>Categoria</span>
            </button>
          </li>
        </ul>
      </div>
    </S.ButtonContainer>
  );
};

export default ButtonNovo;
