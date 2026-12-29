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
import * as S from "../components/Planning/styles";

type PlanningTabKey = "budgets" | "allocation" | "goals";

const PlanningPage = () => {
  const [activeTab, setActiveTab] = useState<PlanningTabKey>("budgets");
  const { competence, changeCompetence } = usePlanning();

  const showCompetence = activeTab !== "goals";

  return (
    <S.PlanningContainer aria-label="Central de Planejamento Financeiro">
      <S.TopBar>
        <S.SectionTitle>Planejamento Ativo</S.SectionTitle>

        {showCompetence && (
          <S.CompetenceStepper aria-label="Competência do planejamento">
            <S.StepperButton
              type="button"
              aria-label="Mês anterior"
              title="Mês anterior"
              onClick={() => changeCompetence(shiftCompetence(competence, -1))}
            >
              <FontAwesomeIcon icon={faChevronLeft} aria-hidden="true" />
            </S.StepperButton>
            <S.CompetenceLabel>{formatCompetenceLabel(competence)}</S.CompetenceLabel>
            <S.StepperButton
              type="button"
              aria-label="Próximo mês"
              title="Próximo mês"
              onClick={() => changeCompetence(shiftCompetence(competence, 1))}
            >
              <FontAwesomeIcon icon={faChevronRight} aria-hidden="true" />
            </S.StepperButton>
          </S.CompetenceStepper>
        )}
      </S.TopBar>

      <S.TabsBar role="tablist" aria-label="Abas de planejamento">
        <S.TabButton
          type="button"
          role="tab"
          aria-selected={activeTab === "budgets"}
          $active={activeTab === "budgets"}
          onClick={() => setActiveTab("budgets")}
        >
          <FontAwesomeIcon icon={faSliders} aria-hidden="true" />
          Orçamentos
        </S.TabButton>
        <S.TabButton
          type="button"
          role="tab"
          aria-selected={activeTab === "allocation"}
          $active={activeTab === "allocation"}
          onClick={() => setActiveTab("allocation")}
        >
          <FontAwesomeIcon icon={faScaleBalanced} aria-hidden="true" />
          Equilíbrio 50/30/20
        </S.TabButton>
        <S.TabButton
          type="button"
          role="tab"
          aria-selected={activeTab === "goals"}
          $active={activeTab === "goals"}
          onClick={() => setActiveTab("goals")}
        >
          <FontAwesomeIcon icon={faBullseye} aria-hidden="true" />
          Metas
        </S.TabButton>
      </S.TabsBar>

      {activeTab === "budgets" && <BudgetsTab />}
      {activeTab === "allocation" && <AllocationTab />}
      {activeTab === "goals" && <GoalsTab />}
    </S.PlanningContainer>
  );
};

export default PlanningPage;
