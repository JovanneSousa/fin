import { OrbitProgress } from "react-loading-indicators";
import { useTheme } from "styled-components";
import { colors } from "../../styles/cores";
import { ContainerLoader } from "./styles";

interface LoaderProps {
  legenda?: boolean;
  type?: "form" | "default";
}

const Loader = ({ legenda = true, type = "default" }: LoaderProps) => {
  const theme = useTheme();
  const spinnerColor = theme?.loaderColor ?? colors.verde;

  return (
    <ContainerLoader
      $variant={type}
      className={type === "form" ? "feedback-container" : undefined}
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={!legenda ? "Carregando..." : undefined}
    >
      <OrbitProgress variant="track-disc" color={spinnerColor} size="medium" />
      {legenda && <p>Carregando...</p>}
    </ContainerLoader>
  );
};

export default Loader;
