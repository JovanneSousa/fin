import ContainerCategories from "../ContainerCategories";
import Dashboards from "../Dashboards";
import ExecutiveSummaryStrip from "../Dashboards/ExecutiveSummaryStrip";
import Seletor from "../Seletor";
import { MainSection } from "./styles";

const Main = () => {
  return (
    <MainSection>
      <Seletor page="main" />
      <ContainerCategories />
      <ExecutiveSummaryStrip />
      <Dashboards />
    </MainSection>
  );
};

export default Main;
