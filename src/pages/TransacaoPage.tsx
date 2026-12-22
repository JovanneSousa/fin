import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faLayerGroup,
  faListUl,
  faRepeat,
} from "@fortawesome/free-solid-svg-icons";
import ContainerCategories from "../components/ContainerCategories";
import Transacoes from "../components/Transacoes";
import RecurrencesTab from "../components/Transacoes/RecurrencesTab";
import InstallmentsTab from "../components/Transacoes/InstallmentsTab";
import * as S from "../components/Transacoes/Phase0Styles";

type ActiveTab = "lancamentos" | "recorrencias" | "parcelamentos";

const TransacaoPage = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>("lancamentos");

  return (
    <>
      <ContainerCategories mobileSlimPeriod />

      <S.TabsHeader role="tablist" aria-label="Seções de transações">
        <S.TabButton
          type="button"
          role="tab"
          aria-selected={activeTab === "lancamentos"}
          $active={activeTab === "lancamentos"}
          onClick={() => setActiveTab("lancamentos")}
        >
          <FontAwesomeIcon icon={faListUl} aria-hidden="true" />
          Lançamentos
        </S.TabButton>

        <S.TabButton
          type="button"
          role="tab"
          aria-selected={activeTab === "recorrencias"}
          $active={activeTab === "recorrencias"}
          onClick={() => setActiveTab("recorrencias")}
        >
          <FontAwesomeIcon icon={faRepeat} aria-hidden="true" />
          Recorrências
        </S.TabButton>

        <S.TabButton
          type="button"
          role="tab"
          aria-selected={activeTab === "parcelamentos"}
          $active={activeTab === "parcelamentos"}
          onClick={() => setActiveTab("parcelamentos")}
        >
          <FontAwesomeIcon icon={faLayerGroup} aria-hidden="true" />
          Parcelamentos
        </S.TabButton>
      </S.TabsHeader>

      {activeTab === "lancamentos" && <Transacoes />}
      {activeTab === "recorrencias" && <RecurrencesTab />}
      {activeTab === "parcelamentos" && <InstallmentsTab />}
    </>
  );
};

export default TransacaoPage;
