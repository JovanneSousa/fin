import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBullseye,
  faChevronLeft,
  faChevronRight,
  faScaleBalanced,
  faSliders,
} from "@fortawesome/free-solid-svg-icons";
import usePlanning from "../Hooks/usePlanning";
import {
  formatCompetenceLabel,
  shiftCompetence,
} from "../components/Planning/constants";
import BudgetsTab from "../components/Planning/BudgetsTab";
import AllocationTab from "../components/Planning/AllocationTab";
import GoalsTab from "../components/Planning/GoalsTab";
import * as P from "../components/Planning/styles";

type PlanningTabKey = "budgets" | "allocation" | "goals";

const PlanningPage = () => {
  const [activeTab, setActiveTab] = useState<PlanningTabKey>("budgets");
  const { competence, changeCompetence } = usePlanning();

  const showCompetence = activeTab !== "goals";

  return (
    <P.PlanningContainer aria-label="Central de Planejamento Financeiro">
      <P.TopBar>
        <P.SectionTitle>Planejamento Ativo</P.SectionTitle>

        {showCompetence && (
          <P.CompetenceStepper aria-label="Competência do planejamento">
            <P.StepperButton
              type="button"
              aria-label="Mês anterior"
              title="Mês anterior"
              onClick={() => changeCompetence(shiftCompetence(competence, -1))}
            >
              <FontAwesomeIcon icon={faChevronLeft} aria-hidden="true" />
            </P.StepperButton>
            <P.CompetenceLabel>{formatCompetenceLabel(competence)}</P.CompetenceLabel>
            <P.StepperButton
              type="button"
              aria-label="Próximo mês"
              title="Próximo mês"
              onClick={() => changeCompetence(shiftCompetence(competence, 1))}
            >
              <FontAwesomeIcon icon={faChevronRight} aria-hidden="true" />
            </P.StepperButton>
          </P.CompetenceStepper>
        )}
      </P.TopBar>

      <P.TabsBar role="tablist" aria-label="Abas de planejamento">
        <P.TabButton
          type="button"
          role="tab"
          aria-selected={activeTab === "budgets"}
          $active={activeTab === "budgets"}
          onClick={() => setActiveTab("budgets")}
        >
          <FontAwesomeIcon icon={faSliders} aria-hidden="true" />
          Orçamentos
        </P.TabButton>
        <P.TabButton
          type="button"
          role="tab"
          aria-selected={activeTab === "allocation"}
          $active={activeTab === "allocation"}
          onClick={() => setActiveTab("allocation")}
        >
          <FontAwesomeIcon icon={faScaleBalanced} aria-hidden="true" />
          Equilíbrio 50/30/20
        </P.TabButton>
        <P.TabButton
          type="button"
          role="tab"
          aria-selected={activeTab === "goals"}
          $active={activeTab === "goals"}
          onClick={() => setActiveTab("goals")}
        >
          <FontAwesomeIcon icon={faBullseye} aria-hidden="true" />
          Metas
        </P.TabButton>
      </P.TabsBar>

      {activeTab === "budgets" && <BudgetsTab />}
      {activeTab === "allocation" && <AllocationTab />}
      {activeTab === "goals" && <GoalsTab />}
    </P.PlanningContainer>
  );
};

export default PlanningPage;
