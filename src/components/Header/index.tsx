import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faMoon,
  faRightFromBracket,
  faSun,
} from "@fortawesome/free-solid-svg-icons";
import { HeaderSection } from "./styles";
import Button from "../Button";
import { logout } from "../../Store/reducers/auth";
import { toggleTheme } from "../../Store/reducers/theme";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootReducer } from "../../Store";
import useUser from "../../Hooks/useUser";
import SkeletonCustom from "../SkeletonCustom";
import ThemeCustomizer from "../ThemeCustomizer";
import type { Tabs } from "../../Utils/Enums/Tabs";
import { logoutRedirect } from "../../Services/oidcClient";

interface HeaderProps {
  activeTabs: Tabs;
}

const texto: Record<Tabs, string> = {
  dashboard: "Dashboard",
  planejamento: "Planejamento",
  categorias: "Categorias",
  transacoes: "Transações",
  relatorios: "Relatórios",
};

const Header = ({ activeTabs }: HeaderProps) => {
  const { fetch } = useUser();
  const { dark } = useSelector((state: RootReducer) => state.theme);
  const dispatch = useDispatch<AppDispatch>();

  const deslogar = () => {
    dispatch(logout());
    void logoutRedirect();
  };

  return (
    <HeaderSection>
      <div className="container">
        <div className="header-heading">
          <h1 className="page-title">{texto[activeTabs]}</h1>
          {fetch.status === "loading" ? (
            <SkeletonCustom altura="16px" largura="128px" />
          ) : (
            <p className="greeting">
              Olá, <strong>{fetch.user?.nome}</strong>
            </p>
          )}
        </div>

        <div className="header-actions">
          <ThemeCustomizer />

          <Button
            className="header-theme-btn"
            variant="ghost"
            padding="small"
            type="button"
            aria-label={dark ? "Ativar modo claro" : "Ativar modo escuro"}
            title={dark ? "Modo claro" : "Modo escuro"}
            onClick={() => dispatch(toggleTheme())}
          >
            <FontAwesomeIcon
              icon={dark ? faSun : faMoon}
              aria-hidden="true"
            />
          </Button>

          <Button
            className="header-logout-btn"
            variant="ghost"
            padding="small"
            type="button"
            onClick={deslogar}
          >
            <FontAwesomeIcon icon={faRightFromBracket} aria-hidden="true" />
            <span>Sair</span>
          </Button>
        </div>
      </div>
    </HeaderSection>
  );
};

export default Header;
