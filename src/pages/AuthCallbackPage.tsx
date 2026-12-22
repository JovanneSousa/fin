import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";
import Button from "../components/Button";
import Loader from "../components/Loader";
import {
  handleLoginCallback,
  loginRedirect,
} from "../Services/oidcClient";
import type { AppDispatch } from "../Store";
import { setOidcSession } from "../Store/reducers/auth";

const CallbackContainer = styled.main`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background-color: ${(props) => props.theme.shiningGray};
  color: ${(props) => props.theme.textColor};
`;

const CallbackCard = styled.section`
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

const ActionsRow = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 8px;
`;

interface OAuthErrorInfo {
  title: string;
  message: string;
  isAccessDenied: boolean;
}

const getInitialOAuthError = (): OAuthErrorInfo | null => {
  if (typeof window === "undefined") return null;

  const params = new URLSearchParams(window.location.search);
  const oauthError = params.get("error");
  if (!oauthError) return null;

  // Não renderiza error_description diretamente da URL para evitar Content Spoofing / Phishing
  const isAccessDenied = oauthError === "access_denied";

  return {
    title: isAccessDenied
      ? "Acesso não autorizado"
      : "Não foi possível concluir o login",
    message: isAccessDenied
      ? "Sua conta não possui permissão para acessar o sistema Fin. Entre com outra conta ou solicite acesso ao administrador."
      : "Ocorreu um erro durante a autenticação na Identix. Tente entrar novamente.",
    isAccessDenied,
  };
};

const AuthCallbackPage = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const processedRef = useRef(false);
  const [errorInfo, setErrorInfo] = useState<OAuthErrorInfo | null>(
    getInitialOAuthError,
  );

  useEffect(() => {
    if (errorInfo || processedRef.current) return;
    processedRef.current = true;

    handleLoginCallback()
      .then(({ user, returnTo }) => {
        dispatch(
          setOidcSession({
            id: user.profile.sub,
            name:
              user.profile.name ||
              user.profile.preferred_username ||
              user.profile.email ||
              "Usuário",
          }),
        );
        navigate(returnTo, { replace: true });
      })
      .catch(() => {
        setErrorInfo({
          title: "Sessão de login expirada",
          message:
            "Não foi possível validar o retorno da autenticação. Tente entrar novamente.",
          isAccessDenied: false,
        });
      });
  }, [dispatch, errorInfo, navigate]);

  if (!errorInfo) {
    return <Loader />;
  }

  return (
    <CallbackContainer>
      <CallbackCard role="alert">
        <h1>{errorInfo.title}</h1>
        <p>{errorInfo.message}</p>
        <ActionsRow>
          {errorInfo.isAccessDenied ? (
            <Button
              type="button"
              onClick={() => void loginRedirect("/dashboard", { prompt: "login" })}
            >
              Trocar de conta
            </Button>
          ) : (
            <Button type="button" onClick={() => void loginRedirect("/dashboard")}>
              Tentar novamente
            </Button>
          )}
        </ActionsRow>
      </CallbackCard>
    </CallbackContainer>
  );
};

export default AuthCallbackPage;
