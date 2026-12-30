import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye, faEyeSlash, faRightFromBracket } from "@fortawesome/free-solid-svg-icons";
import { HeaderSection } from "./styles";
import Button from "../Button";
import { logout } from "../../Store/reducers/auth";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "../../Store";
import useUser from "../../Hooks/useUser";
import SkeletonCustom from "../SkeletonCustom";
import ThemeCustomizer from "../ThemeCustomizer";
import { Tabs } from "../../Utils/Enums/Tabs";
import { logoutRedirect } from "../../Services/oidcClient";
import { usePrivacy } from "../../contexts/Privacy/usePrivacy";

interface HeaderProps {
  activeTabs: Tabs;
}

const texto: Record<Tabs, string> = {
  dashboard: "Dashboard",
  planejamento: "Planejamento",
  carteiras: "Carteiras",
  cartoes: "Cartões",
  dividas: "Dívidas",
  categorias: "Categorias",
  transacoes: "Transações",
  relatorios: "Relatórios",
};

const Header = ({ activeTabs }: HeaderProps) => {
  const { fetch } = useUser();
  const dispatch = useDispatch<AppDispatch>();
  const { hideValues, togglePrivacy } = usePrivacy();

  const deslogar = () => {
    dispatch(logout());
    void logoutRedirect();
  };

  const showGreeting = activeTabs === Tabs.DASHBOARD;

  return (
    <HeaderSection>
      <div className="container">
        <div className="header-heading">
          <h1 className="page-title">{texto[activeTabs]}</h1>
          {showGreeting &&
            (fetch.status === "loading" ? (
              <SkeletonCustom altura="16px" largura="128px" />
            ) : (
              <p className="greeting">
                Olá, <strong>{fetch.user?.nome}</strong>
              </p>
            ))}
        </div>

        <div className="header-actions">
          <Button
            variant="ghost"
            padding="small"
            type="button"
            aria-label={hideValues ? "Mostrar valores" : "Ocultar valores"}
            title={hideValues ? "Mostrar valores" : "Ocultar valores"}
            onClick={togglePrivacy}
          >
            <FontAwesomeIcon icon={hideValues ? faEyeSlash : faEye} aria-hidden="true" />
          </Button>

          <ThemeCustomizer />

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
