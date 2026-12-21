import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight,
  faMoon,
  faSun,
} from "@fortawesome/free-solid-svg-icons";
import { LoginSection } from "./styles";
import { useDispatch, useSelector } from "react-redux";
import { clearState } from "../../Store/reducers/auth";
import { toggleTheme } from "../../Store/reducers/theme";
import type { AppDispatch, RootReducer } from "../../Store";
import Loader from "../Loader";
import FormLogin from "./FormLogin";
import FormRegister from "./FormRegister";
import FormForgot from "./FormForgot";
import useAuth from "../../Hooks/useAuth";
import Feedback from "../Feedback";
import FormReset from "./FormReset";
import Button from "../Button";
import ThemeCustomizer from "../ThemeCustomizer";

export type PageType = "Login" | "Registrar" | "Forgot" | "Reset";

export interface AuthPageProps {
  resetPassData: {
    email: string | null;
    token: string | null;
  };
}

const Auth = ({ resetPassData }: AuthPageProps) => {
  const [internalPage, setInternalPage] = useState<PageType>("Login");
  const dispatch = useDispatch<AppDispatch>();
  const { dark } = useSelector((state: RootReducer) => state.theme);
  const { loading, success, limparParams, loginTeste } = useAuth();

  const handleToggle = (newPage: PageType) => {
    dispatch(clearState());
    setInternalPage(newPage);
    limparParams();
  };

  const title: Record<PageType, string> = {
    Login: "Login",
    Registrar: "Registrar",
    Forgot: "Recuperar senha",
    Reset: "Cadastrar nova senha",
  };

  const form: Record<PageType, React.ReactNode> = {
    Login: <FormLogin handleForgot={handleToggle} />,
    Registrar: <FormRegister />,
    Forgot: <FormForgot />,
    Reset: <FormReset resetPassData={resetPassData} />,
  };

  const buttonText: Record<PageType, string> = {
    Login: "Criar uma conta",
    Registrar: "Voltar para o login",
    Forgot: "Voltar para o login",
    Reset: "Cancelar",
  };

  const funcButton: Record<PageType, () => void> = {
    Login: () => handleToggle("Registrar"),
    Registrar: () => handleToggle("Login"),
    Forgot: () => handleToggle("Login"),
    Reset: () => handleToggle("Login"),
  };

  const page: PageType =
    resetPassData.email && resetPassData.token ? "Reset" : internalPage;

  return (
    <main className="container">
      <LoginSection>
        <div className="auth-header">
          <div className="auth-brand">
            <img src="/FinanceBackup.svg" alt="Logo FinControl" />
            <div>
              <span className="brand-title">FinControl</span>
              <p className="brand-sub">Controle financeiro</p>
            </div>
          </div>

          <div className="auth-actions">
            <ThemeCustomizer />

            <Button
              className="auth-theme-btn"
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
          </div>
        </div>

        <div className="form">
          <h1 className="title">{title[page]}</h1>

          {success ? (
            <Feedback type="form" success={success} noButton={true} />
          ) : (
            <>
              {form[page]}
              {loading && <Loader type="form" />}
            </>
          )}

          {page === "Login" && (
            <>
              <div className="auth-divider" role="separator">
                <span>ou</span>
              </div>

              <Button
                className="login-visit"
                variant="secondary"
                padding="small"
                type="button"
                onClick={loginTeste}
              >
                Entrar como visitante
              </Button>
            </>
          )}

          <button
            type="button"
            onClick={funcButton[page]}
            className="create-btn"
          >
            <span>{buttonText[page]}</span>
            <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
          </button>
        </div>
      </LoginSection>
    </main>
  );
};

export default Auth;
