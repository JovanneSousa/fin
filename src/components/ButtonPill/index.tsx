import type React from "react";
import { PillStyled } from "./styles";

interface PillProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  radius?: boolean;
}

const ButtonPill: React.FC<PillProps> = ({
  children,
  className,
  onClick,
  radius = true,
  type = "button",
  ...rest
}) => {
  return (
    <PillStyled
      type={type}
      radius={radius}
      onClick={onClick}
      className={className}
      {...rest}
    >
      {children}
    </PillStyled>
  );
};

export default ButtonPill;
