import { useCallback, useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import styled from "styled-components";
import Button from "../components/Button";
import Loader from "../components/Loader";
import useAuth from "../Hooks/useAuth";
import { loginRedirect } from "../Services/oidcClient";

const ErrorContainer = styled.main`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background-color: ${(props) => props.theme.shiningGray};
  color: ${(props) => props.theme.textColor};
`;

const ErrorCard = styled.section`
  width: 100%;
  max-width: 420px;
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

const PrivateRoute = () => {
  const { isAuthenticated, isAuthLoading } = useAuth();
  const location = useLocation();
  const [redirectFailed, setRedirectFailed] = useState(false);

  const returnTo = `${location.pathname}${location.search}`;

  const handleRetry = useCallback(() => {
    setRedirectFailed(false);
    void loginRedirect(returnTo).catch(() => {
      setRedirectFailed(true);
    });
  }, [returnTo]);

  useEffect(() => {
    if (isAuthLoading || isAuthenticated) return;

    let active = true;
    void loginRedirect(returnTo).catch(() => {
      if (active) setRedirectFailed(true);
    });

    return () => {
      active = false;
    };
  }, [isAuthLoading, isAuthenticated, returnTo]);

  if (redirectFailed && !isAuthenticated) {
    return (
      <ErrorContainer>
        <ErrorCard role="alert">
          <h1>Serviço de autenticação indisponível</h1>
          <p>
            Não foi possível conectar à Identix para iniciar seu login. Tente
            novamente em instantes.
          </p>
          <Button type="button" onClick={handleRetry}>
            Tentar novamente
          </Button>
        </ErrorCard>
      </ErrorContainer>
    );
  }

  if (isAuthLoading || !isAuthenticated) {
    return <Loader />;
  }

  return <Outlet />;
};

export default PrivateRoute;
