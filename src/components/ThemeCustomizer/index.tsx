import { useEffect, useId, useMemo, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheck,
  faMoon,
  faPalette,
  faSun,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootReducer } from "../../Store";
import { setDarkMode, setThemePalette } from "../../Store/reducers/theme";
import {
  THEME_PALETTES,
  type ThemePaletteId,
} from "../../styles/themePalettes";
import useClickOutside from "../../Hooks/useClickOutside";
import * as S from "./styles";

const ThemeCustomizer = () => {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const dispatch = useDispatch<AppDispatch>();
  const { dark, palette } = useSelector((state: RootReducer) => state.theme);

  const outsideItems = useMemo(
    () => [
      {
        ref: wrapperRef,
        isOpen,
        onClose: () => setIsOpen(false),
      },
    ],
    [isOpen],
  );

  useClickOutside(outsideItems);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const handleSelectPalette = (nextPalette: ThemePaletteId) => {
    dispatch(setThemePalette(nextPalette));
  };

  return (
    <S.CustomizerWrapper ref={wrapperRef}>
      <S.TriggerButton
        ref={triggerRef}
        type="button"
        aria-label="Personalizar tema"
        title="Personalizar tema"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <FontAwesomeIcon icon={faPalette} aria-hidden="true" />
        <span className="active-swatch-dot" aria-hidden="true" />
      </S.TriggerButton>

      {isOpen && (
        <S.PopoverPanel role="dialog" aria-labelledby={titleId}>
          <div className="popover-header">
            <span id={titleId} className="popover-title">
              Personalizar tema
            </span>
            <button
              type="button"
              className="popover-close"
              aria-label="Fechar"
              title="Fechar"
              onClick={() => {
                setIsOpen(false);
                triggerRef.current?.focus();
              }}
            >
              <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
            </button>
          </div>

          <div className="section">
            <span className="section-label">Modo</span>
            <div
              className="mode-group"
              role="radiogroup"
              aria-label="Modo de aparência"
            >
              <button
                type="button"
                role="radio"
                aria-checked={!dark}
                className="mode-option"
                onClick={() => dispatch(setDarkMode(false))}
              >
                <FontAwesomeIcon icon={faSun} aria-hidden="true" />
                <span>Claro</span>
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={dark}
                className="mode-option"
                onClick={() => dispatch(setDarkMode(true))}
              >
                <FontAwesomeIcon icon={faMoon} aria-hidden="true" />
                <span>Escuro</span>
              </button>
            </div>
          </div>

          <div className="section">
            <span className="section-label">Paleta de cores</span>
            <div
              className="palette-grid"
              role="radiogroup"
              aria-label="Paleta de cores"
            >
              {THEME_PALETTES.map((item) => {
                const isSelected = palette === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    className="palette-card"
                    data-palette-preview={item.id}
                    onClick={() => handleSelectPalette(item.id)}
                  >
                    <span className="palette-option-main">
                      <span className="swatch-dot" aria-hidden="true" />
                      <span className="palette-name">{item.name}</span>
                    </span>
                    {isSelected && (
                      <FontAwesomeIcon
                        icon={faCheck}
                        className="palette-check"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </S.PopoverPanel>
      )}
    </S.CustomizerWrapper>
  );
};

export default ThemeCustomizer;
