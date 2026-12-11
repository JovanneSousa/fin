import type React from "react";
import { ButtonStyled } from "./styles";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChevronLeft,
  faChevronRight,
  faChevronDown,
  faChevronUp,
  faAngleDoubleLeft,
  faAngleDoubleRight,
  faClose,
  faPlus,
  faFilter,
} from "@fortawesome/free-solid-svg-icons";

type IconTypes =
  | "left"
  | "right"
  | "down"
  | "up"
  | "doubleLeft"
  | "doubleRight"
  | "close"
  | "plus"
  | "filter";

export type ButtonVariant = "primary" | "secondary" | "danger" | "ghost";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children?: React.ReactNode;
  variant?: ButtonVariant;
  bgColor?: string;
  padding?: "big" | "medium" | "small";
  icon?: IconTypes;
}

const icone = {
  left: <FontAwesomeIcon icon={faChevronLeft} aria-hidden="true" />,
  right: <FontAwesomeIcon icon={faChevronRight} aria-hidden="true" />,
  doubleLeft: <FontAwesomeIcon icon={faAngleDoubleLeft} aria-hidden="true" />,
  doubleRight: <FontAwesomeIcon icon={faAngleDoubleRight} aria-hidden="true" />,
  down: <FontAwesomeIcon icon={faChevronDown} aria-hidden="true" />,
  up: <FontAwesomeIcon icon={faChevronUp} aria-hidden="true" />,
  close: <FontAwesomeIcon icon={faClose} aria-hidden="true" />,
  plus: <FontAwesomeIcon icon={faPlus} aria-hidden="true" />,
  filter: <FontAwesomeIcon icon={faFilter} aria-hidden="true" />,
};

const Button = ({
  children,
  type = "button",
  variant,
  bgColor,
  padding = "small",
  icon,
  ...rest
}: ButtonProps) => {
  return (
    <ButtonStyled
      type={type}
      variant={variant}
      bgColor={bgColor}
      padding={padding}
      {...rest}
    >
      {icon && icone[icon]}
      {children}
    </ButtonStyled>
  );
};

export default Button;
