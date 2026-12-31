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
  background-color: var(--bg-canvas);
  color: var(--text-primary);
`;

const LogoutCard = styled.section`
  width: 100%;
  max-width: 400px;
  padding: 32px;
  border-radius: var(--radius-lg);
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  box-shadow: var(--shadow-md);
  display: flex;
  flex-direction: column;
  gap: 16px;
  text-align: center;

  h1 {
    margin: 0;
    font-size: var(--fs-2xl);
    font-weight: 600;
    color: var(--text-primary);
  }

  p {
    margin: 0;
    font-size: var(--fs-md);
    line-height: 1.5;
    color: var(--text-secondary);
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
          Você saiu da sua conta com segurança. Quando quiser voltar ao
          FinControl, clique no botão abaixo.
        </p>
        <Button type="button" onClick={() => void loginRedirect("/dashboard")}>
          Entrar novamente
        </Button>
      </LogoutCard>
    </LogoutContainer>
  );
};

export default LogoutCallbackPage;
