import { faHouse } from "@fortawesome/free-regular-svg-icons";
import {
  faListUl,
  faTags,
  faAngleLeft,
  faChartPie,
  faCreditCard,
} from "@fortawesome/free-solid-svg-icons";
import * as S from "./styles";
import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import ButtonNovo from "./ButtonNovo";
import useIsMobile from "../../Hooks/useIsMobile";
import { Tabs } from "../../Utils/Enums/Tabs";

interface SideBarProps {
  activeTab: Tabs;
}

const Sidebar = ({ activeTab }: SideBarProps) => {
  const [isOpen, setIsOpen] = useState(true);
  const isMobile = useIsMobile();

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
        </ul>
      </nav>
    </S.SideBarSection>
  );
};

export default Sidebar;
