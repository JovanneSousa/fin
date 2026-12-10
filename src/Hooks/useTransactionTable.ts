import { useState } from "react";
import { useDispatch } from "react-redux";
import { getTransacao, type Transacao } from "../Store/reducers/transactions";
import type { AppDispatch } from "../Store";
import useTransactions from "./useTransactions";
import { usePaginacao } from "./usePaginacao";
import { useFormNew } from "../contexts/FormNew/useFormNew";

export const useTransactionTable = () => {
  const dispatch = useDispatch<AppDispatch>();
  const {
    itemsPeriodo: { itemsFiltrados, statusPeriodo, errorPeriodo },
    setTipo,
    tipo,
    filtros,
    categorias: { receita, despesa },
  } = useTransactions();

  const { abreModal } = useFormNew();

  const paginacao = usePaginacao(itemsFiltrados);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemSelecionado, setItemSelecionado] = useState<Transacao | null>(
    null,
  );
  const [isSearching, setIsSearching] = useState(false);

  const abreBusca = () => {
    setIsSearching(true);
  };

  const atualizaBusca = (valor: string) => {
    filtros.setBusca(valor);
    setIsSearching(true);
    paginacao.primeiraPagina();
  };

  const fechaBusca = () => {
    if (isSearching && !filtros.busca.trim()) {
      setIsSearching(false);
    }
  };

  const limpaBusca = () => {
    filtros.setBusca("");
    setIsSearching(false);
    paginacao.primeiraPagina();
  };

  const abrirDetalhes = (id: string) => {
    dispatch(getTransacao(id));
    abreModal("editTransacao");
  };

  const changeType = (tipo: "todos" | "receita" | "despesa") => {
    setTipo(tipo);
    paginacao.primeiraPagina();
  };

  return {
    receita,
    despesa,
    isDeleteModalOpen,
    itemSelecionado,
    isSearching,
    tipo,
    paginacao,
    statusPeriodo,
    errorPeriodo,
    filtros: {
      ...filtros,
      setBusca: atualizaBusca,
    },
    abrirDetalhes,
    fechaBusca,
    limpaBusca,
    abreBusca,
    setIsDeleteModalOpen,
    setItemSelecionado,
    changeType,
  };
};
