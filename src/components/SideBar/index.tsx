import { faHouse } from "@fortawesome/free-regular-svg-icons";
import {
  faListUl,
  faTags,
  faAngleLeft,
  faChartPie,
  faCreditCard,
  faWallet,
  faEllipsis,
  faEye,
  faEyeSlash,
  faBullseye,
} from "@fortawesome/free-solid-svg-icons";
import * as S from "./styles";
import { useEffect, useRef, useState } from "react";
import { NavLink } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import ButtonNovo from "./ButtonNovo";
import useIsMobile from "../../Hooks/useIsMobile";
import { Tabs } from "../../Utils/Enums/Tabs";
import { usePrivacy } from "../../contexts/Privacy/usePrivacy";

interface SideBarProps {
  activeTab: Tabs;
}

const Sidebar = ({ activeTab }: SideBarProps) => {
  const [isOpen, setIsOpen] = useState(() => window.innerWidth >= 1024);
  const isMobile = useIsMobile();
  const { hideValues, togglePrivacy } = usePrivacy();
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLLIElement | null>(null);
  const moreActive =
    activeTab === Tabs.CARTEIRAS ||
    activeTab === Tabs.DIVIDAS ||
    activeTab === Tabs.CATEGORIAS ||
    activeTab === Tabs.PLANEJAMENTO ||
    activeTab === Tabs.RELATORIOS;

  useEffect(() => {
    // Tablet (769-1024px): recolhe a sidebar para preservar a area util das tabelas
    const mq = window.matchMedia("(max-width: 1023px)");
    const onChange = (e: MediaQueryListEvent) => setIsOpen(!e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!moreOpen) return;
    const onDown = (e: MouseEvent) => {
      if (!moreRef.current?.contains(e.target as Node)) setMoreOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMoreOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [moreOpen]);

  return (
    <S.SideBarSection isOpen={isOpen}>
      <S.Logo>
        <img src="/FinanceBackup.svg" alt="Logo FinControl" />
        <div className="text-container">
          <span className="brand-name">FinControl</span>
          <p>Controle financeiro</p>
        </div>
      </S.Logo>

      <button
        type="button"
        className={`toggle ${isOpen ? "open" : "closed"}`}
        aria-label={isOpen ? "Recolher menu lateral" : "Expandir menu lateral"}
        aria-expanded={isOpen}
        title={isOpen ? "Recolher menu" : "Expandir menu"}
        onClick={() => setIsOpen(!isOpen)}
      >
        <FontAwesomeIcon icon={faAngleLeft} aria-hidden="true" />
      </button>

      {!isMobile && <ButtonNovo isOpen={isOpen} />}

      <nav aria-label="Navegação principal">
        <ul className="ul-menu">
          <li className={activeTab === Tabs.DASHBOARD ? "is-active" : ""}>
            <S.StyledLink
              isOpen={isOpen}
              to="/dashboard"
              aria-current={activeTab === Tabs.DASHBOARD ? "page" : undefined}
            >
              <S.StyledIcon
                padding="default"
                size="lg"
                icon={faHouse}
                aria-hidden="true"
              />
              {(isOpen || isMobile) && (
                <span className="nav-label">
                  {isMobile ? "Início" : "Dashboard"}
                </span>
              )}
            </S.StyledLink>
          </li>

          <li className={activeTab === Tabs.TRANSACOES ? "is-active" : ""}>
            <S.StyledLink
              isOpen={isOpen}
              to="/transacoes"
              aria-current={activeTab === Tabs.TRANSACOES ? "page" : undefined}
            >
              <S.StyledIcon
                padding="default"
                size="lg"
                icon={faListUl}
                aria-hidden="true"
              />
              {(isOpen || isMobile) && (
                <span className="nav-label">Transações</span>
              )}
            </S.StyledLink>
          </li>

          {isMobile && (
            <li className="mobile-new-slot">
              <ButtonNovo isOpen={isOpen} />
            </li>
          )}

          {!isMobile && (
            <li className={activeTab === Tabs.CARTEIRAS ? "is-active" : ""}>
              <S.StyledLink
                isOpen={isOpen}
                to="/carteiras"
                aria-current={
                  activeTab === Tabs.CARTEIRAS ? "page" : undefined
                }
              >
                <S.StyledIcon
                  padding="default"
                  size="lg"
                  icon={faWallet}
                  aria-hidden="true"
                />
                {isOpen && <span className="nav-label">Carteiras</span>}
              </S.StyledLink>
            </li>
          )}

          <li className={activeTab === Tabs.CARTOES ? "is-active" : ""}>
            <S.StyledLink
              isOpen={isOpen}
              to="/cartoes"
              aria-current={activeTab === Tabs.CARTOES ? "page" : undefined}
            >
              <S.StyledIcon
                padding="default"
                size="lg"
                icon={faCreditCard}
                aria-hidden="true"
              />
              {(isOpen || isMobile) && (
                <span className="nav-label">Cartões</span>
              )}
            </S.StyledLink>
          </li>

          {isMobile && (
            <li
              ref={moreRef}
              className={`mais-slot ${moreActive ? "is-active" : ""}`}
            >
              <button
                type="button"
                className="mais-btn"
                aria-haspopup="menu"
                aria-expanded={moreOpen}
                aria-current={moreActive ? "page" : undefined}
                onClick={() => setMoreOpen((prev) => !prev)}
              >
                <S.StyledIcon
                  padding="default"
                  size="lg"
                  icon={faEllipsis}
                  aria-hidden="true"
                />
                <span className="nav-label">Mais</span>
              </button>
              <div
                role="menu"
                aria-label="Mais opções"
                className={`mais-menu ${moreOpen ? "open" : ""}`}
              >
                <NavLink
                  role="menuitem"
                  to="/carteiras"
                  onClick={() => setMoreOpen(false)}
                >
                  <FontAwesomeIcon icon={faWallet} aria-hidden="true" />
                  Carteiras
                </NavLink>
                <NavLink
                  role="menuitem"
                  to="/categorias"
                  onClick={() => setMoreOpen(false)}
                >
                  <FontAwesomeIcon icon={faTags} aria-hidden="true" />
                  Categorias
                </NavLink>
                <NavLink
                  role="menuitem"
                  to="/planejamento"
                  onClick={() => setMoreOpen(false)}
                >
                  <FontAwesomeIcon icon={faBullseye} aria-hidden="true" />
                  Planejamento
                </NavLink>
                <NavLink
                  role="menuitem"
                  to="/relatorios"
                  onClick={() => setMoreOpen(false)}
                >
                  <FontAwesomeIcon icon={faChartPie} aria-hidden="true" />
                  Relatórios
                </NavLink>
                <button
                  type="button"
                  role="menuitem"
                  className="mais-action"
                  onClick={() => {
                    togglePrivacy();
                    setMoreOpen(false);
                  }}
                >
                  <FontAwesomeIcon
                    icon={hideValues ? faEye : faEyeSlash}
                    aria-hidden="true"
                  />
                  {hideValues ? "Mostrar valores" : "Ocultar valores"}
                </button>
              </div>
            </li>
          )}

          {!isMobile && (
          <li className={activeTab === Tabs.CATEGORIAS ? "is-active" : ""}>
            <S.StyledLink
              isOpen={isOpen}
              to="/categorias"
              aria-current={activeTab === Tabs.CATEGORIAS ? "page" : undefined}
            >
              <S.StyledIcon
                padding="default"
                size="lg"
                icon={faTags}
                aria-hidden="true"
              />
              {(isOpen || isMobile) && (
                <span className="nav-label">Categorias</span>
              )}
            </S.StyledLink>
          </li>
          )}

          {!isMobile && (
          <li className={activeTab === Tabs.PLANEJAMENTO ? "is-active" : ""}>
            <S.StyledLink
              isOpen={isOpen}
              to="/planejamento"
              aria-current={activeTab === Tabs.PLANEJAMENTO ? "page" : undefined}
            >
              <S.StyledIcon
                padding="default"
                size="lg"
                icon={faBullseye}
                aria-hidden="true"
              />
              {(isOpen || isMobile) && (
                <span className="nav-label">Planejamento</span>
              )}
            </S.StyledLink>
          </li>
          )}

          {!isMobile && (
          <li className={activeTab === Tabs.RELATORIOS ? "is-active" : ""}>
            <S.StyledLink
              isOpen={isOpen}
              to="/relatorios"
              aria-current={activeTab === Tabs.RELATORIOS ? "page" : undefined}
            >
              <S.StyledIcon
                padding="default"
                size="lg"
                icon={faChartPie}
                aria-hidden="true"
              />
              {(isOpen || isMobile) && (
                <span className="nav-label">Relatórios</span>
              )}
            </S.StyledLink>
          </li>
          )}
        </ul>
      </nav>
    </S.SideBarSection>
  );
};

export default Sidebar;
