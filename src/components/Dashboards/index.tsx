import GraficoBarras from "../Graficos/GraficoBarras";
import GraficoRosca from "../Graficos/GraficoRosca";
import GraficoLinha from "../Graficos/GraficoLinha";
import { DashboardsSection } from "./styles";

const Dashboards = () => {
  return (
    <DashboardsSection>
      <div className="container-analysis">
        <GraficoBarras />
        <GraficoRosca />
        <GraficoLinha />
      </div>
    </DashboardsSection>
  );
};

export default Dashboards;
