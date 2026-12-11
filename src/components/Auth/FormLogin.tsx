import Button from "../Button";
import { useForm } from "react-hook-form";
import { loginSchema } from "../../validations/loginSchema";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import Formulario from "../Formulario";
import { StyledIconForm } from "../Formulario/styles";
import { faEnvelope, faLock } from "@fortawesome/free-solid-svg-icons";
import type { PageType } from ".";
import useAuth from "../../Hooks/useAuth";

export type LoginFormData = yup.InferType<typeof loginSchema>;

export interface FormAuthProps {
  handleForgot: (value: PageType) => void;
}

const FormLogin = ({ handleForgot }: FormAuthProps) => {
  const { error, logar } = useAuth();

  const {
    register: loginInput,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: yupResolver(loginSchema),
  });

  const onSubmit = (data: LoginFormData) => {
    logar(data).then(() => reset());
  };

  return (
    <Formulario size="small" onSubmit={handleSubmit(onSubmit)}>
      <div className="input-wrapper">
        <label htmlFor="login-email">E-mail</label>
        <input
          id="login-email"
          type="email"
          placeholder="seu@email.com"
          autoComplete="email"
          {...loginInput("email")}
        />
        <StyledIconForm size="small" icon={faEnvelope} aria-hidden="true" />
        <span>{errors.email?.message}</span>
      </div>

      <div className="input-wrapper">
        <label htmlFor="login-password">Senha</label>
        <input
          id="login-password"
          type="password"
          placeholder="Sua senha"
          autoComplete="current-password"
          {...loginInput("password")}
        />
        <StyledIconForm size="small" icon={faLock} aria-hidden="true" />
        <span>{errors.password?.message}</span>
      </div>

      <Button padding="medium" variant="primary" type="submit">
        Entrar
      </Button>

      {error && (
        <span className="auth-error" role="alert">
          {error}
        </span>
      )}

      <button
        type="button"
        className="forgot-btn"
        onClick={() => handleForgot("Forgot")}
      >
        Esqueci minha senha
      </button>
    </Formulario>
  );
};

export default FormLogin;
