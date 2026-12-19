import { useDispatch, useSelector } from "react-redux";
import { type AppDispatch, type RootReducer } from "../Store";
import type { RegisterFormData } from "../components/Auth/FormRegister";
import { systemName } from "../Services/systemName";
import {
  emitirRecoveryToken,
  logarUsuario,
  logout,
  registrarUsuario,
  resetarSenha,
} from "../Store/reducers/auth";
import { useLocation, useNavigate } from "react-router-dom";
import type { LoginFormData } from "../components/Auth/FormLogin";
import type { ForgotFormData } from "../components/Auth/FormForgot";
import type { ResetPassFormData } from "../components/Auth/FormReset";
import { loginRedirect, logoutRedirect } from "../Services/oidcClient";

const useAuth = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    register,
    login,
    forgot,
    isAuthenticated,
    isAuthLoading,
    user,
    reset,
  } = useSelector((state: RootReducer) => state.auth);

  const limparParams = () => {
    navigate(location.pathname, { replace: true });
  };

  const dispatch = useDispatch<AppDispatch>();

  const loading =
    register.loading || login.loading || forgot.loading || reset.loading;

  const error = register.error || login.error || forgot.error || reset.error;

  const success = forgot.success || reset.success || register.success;

  const logar = async (data: LoginFormData) => {
    const payload = {
      ...data,
      system: systemName,
    };
    await dispatch(logarUsuario(payload)).unwrap();
    navigate("/dashboard");
  };

  const redefinirSenha = async (data: ResetPassFormData) =>
    await dispatch(resetarSenha(data)).unwrap();

  const registrar = async (data: RegisterFormData) => {
    const payload = {
      ...data,
      system: systemName,
      profile: "fin_usuario",
    };
    await dispatch(registrarUsuario(payload)).unwrap();
  };

  const loginTeste = async () => {
    await loginRedirect("/dashboard");
  };

  const recoverToken = async (data: ForgotFormData) => {
    await dispatch(emitirRecoveryToken(data)).unwrap();
  };

  const sair = async () => {
    dispatch(logout());
    await logoutRedirect();
  };

  return {
    success,
    isAuthenticated,
    isAuthLoading: Boolean(isAuthLoading),
    user,
    loading,
    error,
    registrar,
    logar,
    loginTeste,
    recoverToken,
    redefinirSenha,
    limparParams,
    sair,
  };
};

export default useAuth;
