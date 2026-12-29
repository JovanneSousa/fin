import { Outlet, useLocation } from "react-router-dom";
import Header from "../../components/Header";
import Sidebar from "../../components/SideBar";
import { useEffect } from "react";
import Modal from "../../components/ModalContainer";
import FormNew from "../../components/FormNew";
import { useFormNew } from "../../contexts/FormNew/useFormNew";
import useTransactions from "../../Hooks/useTransactions";
import { subtraiMeses, ultimoDiaMesAtual } from "../../Utils/Datas";
import { Tabs } from "../../Utils/Enums/Tabs";

const MODAL_TITLES = {
  receita: "Nova Receita",
  despesa: "Nova Despesa",
  categoria: "Nova Categoria",
  editCategoria: "Editar Categoria",
  editTransacao: "Editar Transação",
} as const;

const DefaultLayout = () => {
  const location = useLocation();

  const { fechaModal, isOpenModal } = useFormNew();

  const path = location.pathname;

  const activeTabMap: Record<string, Tabs> = {
    "/transacoes": Tabs.TRANSACOES,
    "/carteiras": Tabs.CARTEIRAS,
    "/cartoes": Tabs.CARTOES,
    "/dividas": Tabs.DIVIDAS,
    "/dashboard": Tabs.DASHBOARD,
    "/categorias": Tabs.CATEGORIAS,
    "/planejamento": Tabs.PLANEJAMENTO,
    "/relatorios": Tabs.RELATORIOS,
  };

  const activeTab =
    Object.entries(activeTabMap).find(([route]) =>
      path.startsWith(route),
    )?.[1] ?? Tabs.DASHBOARD;

  const {
    itemsPeriodo: { statusPeriodo },
    itemsPeriodoComparativo: { statusComparativo },
    filtros: { aplicarPeriodoComparativo, aplicarPeriodo },
    categorias: { buscaCategorias, status },
  } = useTransactions();
  // busca dados de transações
  useEffect(() => {
    if (statusPeriodo == "idle") {
      const inicio = subtraiMeses(ultimoDiaMesAtual(), 1);
      const fim = ultimoDiaMesAtual();
      aplicarPeriodo(inicio, fim);
    }
  }, [statusPeriodo, aplicarPeriodo]);

  // busca dados de gráfico de linha
  useEffect(() => {
    if (statusComparativo == "idle") aplicarPeriodoComparativo(3);
  }, [statusComparativo, aplicarPeriodoComparativo]);

  // busca as categorias
  useEffect(() => {
    if (status == "idle") buscaCategorias();
  }, [status, buscaCategorias]);

  return (
    <>
      <Sidebar activeTab={activeTab} />
      <div className="main">
        <Header activeTabs={activeTab} />
        <div className="col container">
          <Outlet />
        </div>
      </div>
      <Modal
        onClose={fechaModal}
        isOpen={isOpenModal !== null}
        title={isOpenModal ? MODAL_TITLES[isOpenModal] : undefined}
        maxWidth={
          isOpenModal === "despesa" ||
          isOpenModal === "receita" ||
          isOpenModal === "editTransacao"
            ? "540px"
            : "480px"
        }
      >
        {isOpenModal && <FormNew onClose={fechaModal} typeForm={isOpenModal} />}
      </Modal>
    </>
  );
};
export default DefaultLayout;
