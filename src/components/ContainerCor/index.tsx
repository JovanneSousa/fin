import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { ContainerStyledCor } from "./styles";
import { faCheck } from "@fortawesome/free-solid-svg-icons";

interface ContainerCorProps {
  cor: string;
  onClick?: () => void;
  className?: string;
  ariaLabel?: string;
}

const ContainerCor = ({
  cor,
  onClick,
  className,
  ariaLabel,
}: ContainerCorProps) => {
  const isActive = className === "is-active";
  const isInteractive = Boolean(onClick);

  return (
    <ContainerStyledCor
      as={isInteractive ? "button" : "div"}
      type={isInteractive ? "button" : undefined}
      aria-label={isInteractive ? (ariaLabel ?? `Selecionar cor ${cor}`) : undefined}
      aria-pressed={isInteractive ? isActive : undefined}
      onClick={onClick}
      $interactive={isInteractive}
      cor={cor}
      className={className}
    >
      {isActive && <FontAwesomeIcon icon={faCheck} aria-hidden="true" />}
    </ContainerStyledCor>
  );
};

export default ContainerCor;
