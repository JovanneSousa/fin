import { useForm } from "react-hook-form";
import type { AuthPageProps } from ".";
import Formulario from "../Formulario";
import { StyledIconForm } from "../Formulario/styles";
import { faLock } from "@fortawesome/free-solid-svg-icons";
import { resetPassSchema } from "../../validations/ResetPassSchema";
import * as yup from "yup";
import Button from "../Button";
import useAuth from "../../Hooks/useAuth";
import { yupResolver } from "@hookform/resolvers/yup";

export type ResetPassFormData = yup.InferType<typeof resetPassSchema>;

const FormReset = ({ resetPassData }: AuthPageProps) => {
  const { redefinirSenha, error } = useAuth();

  const {
    register: registerInput,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ResetPassFormData>({
    defaultValues: {
      email: resetPassData.email ?? "",
      token: resetPassData.token ?? "",
    },
    resolver: yupResolver(resetPassSchema),
  });

  const onSubmit = (data: ResetPassFormData) => {
    redefinirSenha(data).then(() => reset());
  };

  return (
    <Formulario size="small" onSubmit={handleSubmit(onSubmit)}>
      <div className="input-wrapper">
        <label htmlFor="reset-password">Nova senha</label>
        <input
          id="reset-password"
          type="password"
          placeholder="Digite a nova senha"
          autoComplete="new-password"
          {...registerInput("password")}
        />
        <StyledIconForm size="small" icon={faLock} aria-hidden="true" />
        <span>{errors.password?.message}</span>
      </div>

      <div className="input-wrapper">
        <label htmlFor="reset-confirm">Confirmar nova senha</label>
        <input
          id="reset-confirm"
          type="password"
          placeholder="Repita a nova senha"
          autoComplete="new-password"
          {...registerInput("confirmPassword")}
        />
        <StyledIconForm size="small" icon={faLock} aria-hidden="true" />
        <span>{errors.confirmPassword?.message}</span>
      </div>

      <Button padding="medium" variant="primary" type="submit">
        Salvar nova senha
      </Button>

      {error && (
        <span className="auth-error" role="alert">
          {error}
        </span>
      )}
    </Formulario>
  );
};

export default FormReset;
