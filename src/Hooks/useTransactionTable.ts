import { useState } from "react";
import { useDispatch } from "react-redux";
import { getTransacao, type Transacao } from "../Store/reducers/transactions";
import type { AppDispatch } from "../Store";
import useTransactions from "./useTransactions";
import { usePaginacao } from "./usePaginacao";
import { useFormNew } from "../contexts/FormNew/useFormNew";
import { primeiroDiaMes, ultimoDiaMesAtual } from "../Utils/Datas";

export const useTransactionTable = () => {
  const dispatch = useDispatch<AppDispatch>();
  const {
    itemsPeriodo: {
      itemsFiltrados,
      todosItemsPeriodo,
      statusPeriodo,
      errorPeriodo,
      startDate,
      endDate,
    },
    setTipo,
    tipo,
    filtros,
    fetchPeriodo,
    categorias: { receita, despesa },
  } = useTransactions();

  const { abreModal } = useFormNew();

  const paginacao = usePaginacao(itemsFiltrados);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemSelecionado, setItemSelecionado] = useState<Transacao | null>(
    null,
  );

  const atualizaBusca = (valor: string) => {
    filtros.setBusca(valor);
    paginacao.primeiraPagina();
  };

  const limpaBusca = () => {
    filtros.setBusca("");
    paginacao.primeiraPagina();
  };

  const limparTodosFiltros = () => {
    filtros.setBusca("");
    setTipo("todos");
    filtros.setFiltersModal({ categories: [], recurring: false });
    paginacao.primeiraPagina();
  };

  const recarregarPeriodo = () => {
    if (startDate && endDate) {
      fetchPeriodo(startDate, endDate);
      return;
    }
    filtros.aplicarPeriodo(primeiroDiaMes(), ultimoDiaMesAtual());
  };

  const abrirNovaTransacao = (modalTipo: "despesa" | "receita") => {
    abreModal(modalTipo);
  };

  const abrirDetalhes = (id: string) => {
    dispatch(getTransacao(id));
    abreModal("editTransacao");
  };

  const changeType = (novoTipo: "todos" | "receita" | "despesa") => {
    setTipo(novoTipo);
    paginacao.primeiraPagina();
  };

  const temFiltroAtivo = Boolean(
    filtros.busca.trim() ||
      tipo !== "todos" ||
      filtros.filtroModal.categories.length > 0 ||
      filtros.filtroModal.recurring,
  );

  return {
    receita,
    despesa,
    isDeleteModalOpen,
    itemSelecionado,
    tipo,
    paginacao,
    statusPeriodo,
    errorPeriodo,
    todosItemsPeriodo,
    temFiltroAtivo,
    filtros: {
      ...filtros,
      setBusca: atualizaBusca,
    },
    abrirDetalhes,
    limpaBusca,
    limparTodosFiltros,
    recarregarPeriodo,
    abrirNovaTransacao,
    setIsDeleteModalOpen,
    setItemSelecionado,
    changeType,
  };
};
