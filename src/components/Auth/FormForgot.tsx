import { useForm } from "react-hook-form";
import Button from "../Button";
import Formulario from "../Formulario";
import { StyledIconForm } from "../Formulario/styles";
import { faEnvelope } from "@fortawesome/free-solid-svg-icons";
import { yupResolver } from "@hookform/resolvers/yup";
import { authSchema } from "../../validations/baseAuthSchema";
import * as yup from "yup";
import useAuth from "../../Hooks/useAuth";

export type ForgotFormData = yup.InferType<typeof authSchema>;

const FormForgot = () => {
  const {
    register: loginInput,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: yupResolver(authSchema) });

  const { error, recoverToken } = useAuth();

  const onSubmit = (data: ForgotFormData) => {
    recoverToken(data).then(() => reset());
  };

  return (
    <Formulario onSubmit={handleSubmit(onSubmit)} size="small">
      <div className="input-wrapper">
        <label htmlFor="forgot-email">E-mail</label>
        <input
          id="forgot-email"
          type="email"
          placeholder="seu@email.com"
          autoComplete="email"
          {...loginInput("email")}
        />
        <StyledIconForm size="small" icon={faEnvelope} aria-hidden="true" />
        <span>{errors.email?.message}</span>
      </div>

      <Button padding="medium" variant="primary" type="submit">
        Enviar link de recuperação
      </Button>

      {error && (
        <span className="auth-error" role="alert">
          {error}
        </span>
      )}
    </Formulario>
  );
};

export default FormForgot;
