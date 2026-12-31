import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootReducer } from "../Store";
import { useCallback, useMemo, useState } from "react";
import {
  createTransaction,
  fetchBalanceSummary,
  fetchSaldoTotal,
  fetchTransactionsPeriod,
  fetchTransactionsPeriodoComparativo,
  getTransacao,
  updateTransaction,
  type CreateTransactionRequest,
  type Transacao,
  type UpdateTransactionRequest,
} from "../Store/reducers/transactions";
import useCategory from "./useCategory";
import { normalizaTexto } from "../Utils/text";
import { TransactionType } from "../Utils/Enums/Transacao";
import {
  parseDataISO,
  primeiroDiaMes,
  ultimoDiaMes,
} from "../Utils/Datas";
import { criarFiltro } from "../Utils/transactionFilter";

export interface Filters {
  categories: string[];
  recurring: boolean;
  status?: "all" | "settled" | "pending";
  walletId?: string;
}

export type TiposColuna = "data" | "descricao" | "categoria" | "valor";

type TipoOrdenacao = "asc" | "desc";

export interface OrdenacaoTabelaTransacao {
  isActive: TiposColuna;
  type: TipoOrdenacao;
}

const useTransactions = () => {
  const [busca, setBusca] = useState<string>("");
  const [filtroModal, setFiltersModal] = useState<Filters>({
    categories: [],
    recurring: false,
  });
  const [tipo, setTipo] = useState<"todos" | "receita" | "despesa">("todos");

  const [ordenacaoTabela, setOrdenacaoTabela] =
    useState<OrdenacaoTabelaTransacao>({
      isActive: "data",
      type: "desc",
    });

  const dispatch = useDispatch<AppDispatch>();
  const {
    periodoSelecionado: {
      items,
      status: statusPeriodo,
      error: errorPeriodo,
      startDate,
      endDate,
      mesReferencia,
    },
    periodoComparativo: {
      items: itemsComparativo,
      status: statusComparativo,
      error: errorComparativo,
      qtdMeses: qtdMesesComparativo,
    },
    itemById: itemPorId,
    createTrancacao,
    updateTransacao,
  } = useSelector((state: RootReducer) => state.transactions);

  const mesSelecionado = useMemo(
    () => parseDataISO(mesReferencia),
    [mesReferencia],
  );

  const {
    getSaldoTotal: saldoTotal,
    balanceSummary,
    statusSaldoTotal,
    loadingGetSaldoTotal,
    periodoSelecionado: { loading },
  } = useSelector((state: RootReducer) => state.transactions);

  const { categorias } = useCategory();

  const filtro = useMemo(() => {
    if (tipo === "todos") return items;
    if (tipo === "receita")
      return items.filter((t) => t.type === TransactionType.Renda);
    if (tipo === "despesa")
      return items.filter((t) => t.type === TransactionType.Despesa);
    return items;
  }, [items, tipo]);

  const toggleOrdenacaoTabela = (coluna: TiposColuna) => {
    setOrdenacaoTabela((prev) => ({
      isActive: coluna,
      type:
        prev.isActive === coluna
          ? prev.type === "asc"
            ? "desc"
            : "asc"
          : "desc",
    }));
  };

  const aplicaFiltroTexto = (items: Transacao[], texto: string) => {
    if (!texto.trim()) return items;

    const termo = normalizaTexto(texto);

    return items.filter(
      (item) =>
        normalizaTexto(item.title).includes(termo) ||
        normalizaTexto(item.category?.name).includes(termo) ||
        normalizaTexto(item.amount.toString()).includes(termo),
    );
  };

  const AplicaOrdenacaoPorValor = (
    filtros: OrdenacaoTabelaTransacao,
    items: Transacao[],
  ) => {
    if (filtros.type === "asc") {
      items.sort((a, b) => Math.abs(a.amount) - Math.abs(b.amount));
    } else {
      items.sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount));
    }
  };

  const AplicaOrdenacaoPorDescricao = (
    filtros: OrdenacaoTabelaTransacao,
    items: Transacao[],
  ) => {
    if (filtros.type == "asc") {
      items.sort((a, b) =>
        a.title.localeCompare(b.title, "pt-BR", { sensitivity: "base" }),
      );
    } else {
      items.sort((a, b) =>
        b.title.localeCompare(a.title, "pt-BR", { sensitivity: "base" }),
      );
    }
  };

  const AplicaFiltroOrdenadoPorCategoria = (
    filtros: OrdenacaoTabelaTransacao,
    items: Transacao[],
  ) => {
    if (filtros.type === "asc") {
      items.sort((a, b) => {
        const nomeA = a.category?.name ?? "";
        const nomeB = b.category?.name ?? "";
        return nomeA.localeCompare(nomeB, "pt-BR", { sensitivity: "base" });
      });
    } else {
      items.sort((a, b) => {
        const nomeA = a.category?.name ?? "";
        const nomeB = b.category?.name ?? "";
        return nomeB.localeCompare(nomeA, "pt-BR", { sensitivity: "base" });
      });
    }
  };

  const AplicaOrdenacaoPorData = (
    filtros: OrdenacaoTabelaTransacao,
    items: Transacao[],
  ) => {
    if (filtros.type == "asc") {
      items.sort(
        (a, b) =>
          new Date(a.transactionDate).getTime() -
          new Date(b.transactionDate).getTime(),
      );
    } else {
      items.sort(
        (a, b) =>
          new Date(b.transactionDate).getTime() -
          new Date(a.transactionDate).getTime(),
      );
    }
  };

  const aplicaFiltroModal = (filtro: Filters, items: Transacao[]) => {
    let list = [...items];
    if (filtro.categories.length > 0) {
      list = list.filter((i) => filtro.categories.includes(i.categoryId));
    }
    if (filtro.recurring !== false) {
      list = list.filter((i) =>
        Boolean(
          i.recurrenceRuleId ||
            i.installmentPlanId ||
            (i.installments && i.installments > 1),
        ),
      );
    }
    if (filtro.status === "pending") {
      list = list.filter((i) => i.status === 0);
    } else if (filtro.status === "settled") {
      list = list.filter((i) => i.status !== 0 && i.status !== 2);
    }
    if (filtro.walletId) {
      list = list.filter((i) => i.walletId === filtro.walletId);
    }

    return list;
  };

  const hydratedItems = useMemo(() => {
    const categoriaMap = new Map(
      [...categorias.receita, ...categorias.despesa].map((c) => [c.id, c]),
    );

    return filtro.map((item) => {
      const categoriaViva = categoriaMap.get(item.categoryId);
      return categoriaViva ? { ...item, category: categoriaViva } : item;
    });
  }, [filtro, categorias.receita, categorias.despesa]);

  const itemsFiltradosPelaModal = useMemo(
    () =>
      aplicaFiltroModal(filtroModal, aplicaFiltroTexto(hydratedItems, busca)),
    [hydratedItems, busca, filtroModal],
  );

  const itemsFiltrados = useMemo(() => {
    const AplicaOrdenacao = (
      filtros: OrdenacaoTabelaTransacao,
      items: Transacao[],
    ) => {
      const list = [...items];

      if (statusPeriodo != "succeeded") return list;

      if (filtros.isActive === "data") AplicaOrdenacaoPorData(filtros, list);
      if (filtros.isActive === "valor") AplicaOrdenacaoPorValor(filtros, list);
      if (filtros.isActive === "descricao")
        AplicaOrdenacaoPorDescricao(filtros, list);
      if (filtros.isActive === "categoria")
        AplicaFiltroOrdenadoPorCategoria(filtros, list);

      return list;
    };

    return AplicaOrdenacao(ordenacaoTabela, itemsFiltradosPelaModal);
  }, [ordenacaoTabela, itemsFiltradosPelaModal, statusPeriodo]);

  const aplicarMes = useCallback(
    (date: Date) => {
      const inicioMes = primeiroDiaMes(date);
      const fimMes = ultimoDiaMes(date);

      dispatch(fetchTransactionsPeriod(criarFiltro(inicioMes, fimMes)));
    },
    [dispatch],
  );

  const aplicarPeriodo = useCallback(
    (inicio: Date, fim: Date) => {
      dispatch(fetchTransactionsPeriod(criarFiltro(inicio, fim)));
    },
    [dispatch],
  );

  const aplicarPeriodoComparativo = useCallback(
    (qtdMeses: number) => {
      dispatch(fetchTransactionsPeriodoComparativo(qtdMeses));
    },
    [dispatch],
  );

  const fetchPeriodo = (startDate: string, endDate: string) => {
    dispatch(fetchTransactionsPeriod({ startDate, endDate }));
  };

  const buscaSaldoTotal = useCallback(() => {
    dispatch(fetchSaldoTotal());
    dispatch(fetchBalanceSummary());
  }, [dispatch]);

  const onSelectMonth = (month: number) =>
    aplicarMes(new Date(mesSelecionado.getFullYear(), month, 1));

  const onPrevMonth = () =>
    aplicarMes(
      new Date(mesSelecionado.getFullYear(), mesSelecionado.getMonth() - 1, 1),
    );

  const onNextMonth = () =>
    aplicarMes(
      new Date(mesSelecionado.getFullYear(), mesSelecionado.getMonth() + 1, 1),
    );
  const onPrevYear = () =>
    aplicarMes(
      new Date(mesSelecionado.getFullYear() - 1, mesSelecionado.getMonth(), 1),
    );

  const onNextYear = () =>
    aplicarMes(
      new Date(mesSelecionado.getFullYear() + 1, mesSelecionado.getMonth(), 1),
    );

  const buscaPorId = useCallback(
    (id: string) => {
      dispatch(getTransacao(id));
    },
    [dispatch],
  );
  const itemById = { ...itemPorId, buscaPorId };

  const filtros = {
    onSelectMonth,
    aplicarPeriodoComparativo,
    aplicarPeriodo,
    setFiltersModal,
    aplicaFiltroTexto,
    busca,
    setBusca,
    ordenacaoTabela,
    toggleOrdenacaoTabela,
    filtroModal,
  };

  const handle = {
    onPrevMonth,
    onNextMonth,
    onPrevYear,
    onNextYear,
  };

  const itemsPeriodo = {
    itemsFiltrados,
    todosItemsPeriodo: items,
    statusPeriodo,
    errorPeriodo,
    startDate,
    endDate,
  };

  const itemsPeriodoComparativo = {
    itemsComparativo,
    statusComparativo,
    errorComparativo,
    qtdMeses: qtdMesesComparativo,
  };

  // const criarFiltroMesAtual = useCallback(() => {
  //   const hoje = new Date();
  //   const inicio = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
  //   const fim = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0);
  //   return criarFiltro(inicio, fim);
  // }, []);

  const criaTransacao = async (transacao: CreateTransactionRequest) => {
    await dispatch(createTransaction(transacao)).unwrap();
  };

  const atualizarTransacao = async (transacao: UpdateTransactionRequest) => {
    await dispatch(updateTransaction(transacao)).unwrap();
  };

  const transacaoCreate = { ...createTrancacao, criaTransacao };
  const transacaoUpdate = { ...updateTransacao, atualizarTransacao };

  return {
    transacaoUpdate,
    transacaoCreate,
    itemById,
    categorias,
    itemsPeriodo,
    itemsPeriodoComparativo,
    saldoTotal,
    balanceSummary,
    statusSaldoTotal,
    loadingGetSaldoTotal,
    loading,
    tipo,
    mesSelecionado,
    handle,
    filtros,
    buscaSaldoTotal,
    setTipo,
    fetchPeriodo,
  };
};

export default useTransactions;
