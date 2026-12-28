import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCalendarDays,
  faChartLine,
  faHeartPulse,
  faLandmark,
} from "@fortawesome/free-solid-svg-icons";
import NetWorthTab from "../components/Reports/NetWorthTab";
import CashFlowForecastTab from "../components/Reports/CashFlowForecastTab";
import HealthComparativeTab from "../components/Reports/HealthComparativeTab";
import CalendarTab from "../components/Reports/CalendarTab";
import * as R from "../components/Reports/styles";

type ReportTabKey = "net-worth" | "forecast" | "health" | "calendar";

const ReportsPage = () => {
  const [activeTab, setActiveTab] = useState<ReportTabKey>("net-worth");

  return (
    <R.ReportsContainer aria-label="Central de Relatórios Financeiros">
      <R.TopBar>
        <R.SectionTitle>Relatórios e Patrimônio</R.SectionTitle>
      </R.TopBar>

      <R.TabsBar role="tablist" aria-label="Abas de relatórios">
        <R.TabButton
          type="button"
          role="tab"
          aria-selected={activeTab === "net-worth"}
          $active={activeTab === "net-worth"}
          onClick={() => setActiveTab("net-worth")}
        >
          <FontAwesomeIcon icon={faLandmark} aria-hidden="true" />
          Patrimônio & Evolução
        </R.TabButton>
        <R.TabButton
          type="button"
          role="tab"
          aria-selected={activeTab === "forecast"}
          $active={activeTab === "forecast"}
          onClick={() => setActiveTab("forecast")}
        >
          <FontAwesomeIcon icon={faChartLine} aria-hidden="true" />
          Fluxo Projetado
        </R.TabButton>
        <R.TabButton
          type="button"
          role="tab"
          aria-selected={activeTab === "health"}
          $active={activeTab === "health"}
          onClick={() => setActiveTab("health")}
        >
          <FontAwesomeIcon icon={faHeartPulse} aria-hidden="true" />
          Saúde & Comparativos
        </R.TabButton>
        <R.TabButton
          type="button"
          role="tab"
          aria-selected={activeTab === "calendar"}
          $active={activeTab === "calendar"}
          onClick={() => setActiveTab("calendar")}
        >
          <FontAwesomeIcon icon={faCalendarDays} aria-hidden="true" />
          Calendário
        </R.TabButton>
      </R.TabsBar>

      {activeTab === "net-worth" && <NetWorthTab />}
      {activeTab === "forecast" && <CashFlowForecastTab />}
      {activeTab === "health" && <HealthComparativeTab />}
      {activeTab === "calendar" && <CalendarTab />}
    </R.ReportsContainer>
  );
};

export default ReportsPage;
