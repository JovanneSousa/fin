import { useEffect } from "react";
import { useDispatch } from "react-redux";
import styled from "styled-components";
import Button from "../components/Button";
import { loginRedirect, userManager } from "../Services/oidcClient";
import type { AppDispatch } from "../Store";
import { logout } from "../Store/reducers/auth";

const LogoutContainer = styled.main`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background-color: ${(props) => props.theme.shiningGray};
  color: ${(props) => props.theme.textColor};
`;

const LogoutCard = styled.section`
  width: 100%;
  max-width: 400px;
  padding: 32px;
  border-radius: 16px;
  background-color: ${(props) => props.theme.defaultBackgroundColor};
  border: 1px solid ${(props) => props.theme.lightGray};
  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.08);
  display: flex;
  flex-direction: column;
  gap: 16px;
  text-align: center;

  h1 {
    margin: 0;
    font-size: var(--fs-2xl);
    font-weight: 600;
  }

  p {
    margin: 0;
    font-size: var(--fs-md);
    line-height: 1.5;
    color: ${(props) => props.theme.gray};
  }
`;

const LogoutCallbackPage = () => {
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    dispatch(logout());
    void userManager
      .signoutRedirectCallback()
      .catch(() => userManager.removeUser())
      .catch(() => undefined);
  }, [dispatch]);

  return (
    <LogoutContainer>
      <LogoutCard>
        <h1>Sessão encerrada com sucesso</h1>
        <p>
          Você saiu da sua conta com segurança. Quando quiser voltar ao Fin,
          clique no botão abaixo.
        </p>
        <Button type="button" onClick={() => void loginRedirect("/dashboard")}>
          Entrar novamente
        </Button>
      </LogoutCard>
    </LogoutContainer>
  );
};

export default LogoutCallbackPage;
