import Button from "../Button";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { registerSchema } from "../../validations/registerSchema";
import * as yup from "yup";
import Formulario from "../Formulario";
import { StyledIconForm } from "../Formulario/styles";
import { faEnvelope, faLock, faUser } from "@fortawesome/free-solid-svg-icons";
import useAuth from "../../Hooks/useAuth";

export type RegisterFormData = yup.InferType<typeof registerSchema>;

const FormRegister = () => {
  const { error, loading, registrar } = useAuth();

  const {
    register: registerInput,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: yupResolver(registerSchema),
  });

  const onSubmit = (data: RegisterFormData) => {
    registrar(data).then(() => reset());
  };

  return (
    <Formulario size="small" onSubmit={handleSubmit(onSubmit)}>
      <div className="input-wrapper">
        <label htmlFor="register-nome">Nome</label>
        <input
          id="register-nome"
          type="text"
          placeholder="Seu nome"
          autoComplete="name"
          {...registerInput("nome")}
        />
        <StyledIconForm size="small" icon={faUser} aria-hidden="true" />
        <span>{errors.nome?.message}</span>
      </div>

      <div className="input-wrapper">
        <label htmlFor="register-email">E-mail</label>
        <input
          id="register-email"
          type="email"
          placeholder="seu@email.com"
          autoComplete="email"
          {...registerInput("email")}
        />
        <StyledIconForm size="small" icon={faEnvelope} aria-hidden="true" />
        <span>{errors.email?.message}</span>
      </div>

      <div className="input-wrapper">
        <label htmlFor="register-password">Senha</label>
        <input
          id="register-password"
          type="password"
          placeholder="Crie uma senha"
          autoComplete="new-password"
          {...registerInput("password")}
        />
        <StyledIconForm size="small" icon={faLock} aria-hidden="true" />
        <span>{errors.password?.message}</span>
      </div>

      <div className="input-wrapper">
        <label htmlFor="register-confirm">Confirmar senha</label>
        <input
          id="register-confirm"
          type="password"
          placeholder="Repita a senha"
          autoComplete="new-password"
          {...registerInput("confirmPassword")}
        />
        <StyledIconForm size="small" icon={faLock} aria-hidden="true" />
        <span>{errors.confirmPassword?.message}</span>
      </div>

      <Button padding="medium" variant="primary" type="submit" disabled={loading}>
        {loading ? "Cadastrando..." : "Cadastrar"}
      </Button>

      {error && (
        <span className="auth-error" role="alert">
          {error}
        </span>
      )}
    </Formulario>
  );
};

export default FormRegister;
