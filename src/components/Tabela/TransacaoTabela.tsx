import { Fragment, useState } from "react";
import { useDispatch } from "react-redux";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowDown,
  faCircleExclamation,
  faCreditCard,
  faInbox,
} from "@fortawesome/free-solid-svg-icons";
import { limitarTexto, toLocalDateIgnoreTimezone } from "../../Utils";
import {
  StyledArrowFilter,
  StyledTable,
  TableStateBox,
  TableWrapper,
  TxMetaBadges,
  TxMetaPill,
} from "./styles";
import Modal from "../ModalContainer";
import { useTransactionTable } from "../../Hooks/useTransactionTable";
import Delete from "../Delete";
import RodapeTabelas from "./RodapeTabelas";
import Icone from "../Icone";
import "react-loading-skeleton/dist/skeleton.css";
import { TableSkeletonRow } from "../Loader/TableSkeletonLoader";
import { formataDataExtenso } from "../../Utils/Datas";
import FilterSection from "../FilterSection";
import { TransactionType } from "../../Utils/Enums/Transacao";
import type { TiposColuna } from "../../Hooks/useTransactions";
import TopoTabela from "./TopoTabela";
import Button from "../Button";
import { usePrivacy } from "../../contexts/Privacy/usePrivacy";
import {
  settleTransaction,
  type Transacao,
} from "../../Store/reducers/transactions";
import type { AppDispatch } from "../../Store";
import TransactionRowActions from "./TransactionRowActions";
import RefundTransactionModal from "./RefundTransactionModal";

interface ColunaTabela {
  key: TiposColuna;
  label: string;
  className?: string;
}

const TransacaoTabela = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { formatMoney } = usePrivacy();
  const [isFilterActive, setIsFilterActive] = useState(false);
  const [settlingId, setSettlingId] = useState<string | null>(null);
  const [refundTarget, setRefundTarget] = useState<Transacao | null>(null);
  const {
    isDeleteModalOpen,
    itemSelecionado,
    tipo,
    statusPeriodo,
    setIsDeleteModalOpen,
    setItemSelecionado,
    limpaBusca,
    limparTodosFiltros,
    recarregarPeriodo,
    abrirNovaTransacao,
    changeType,
    abrirDetalhes,
    paginacao,
    errorPeriodo,
    todosItemsPeriodo,
    temFiltroAtivo,
    filtros,
    despesa,
    receita,
  } = useTransactionTable();

  const {
    busca,
    setBusca,
    setFiltersModal,
    filtroModal,
    ordenacaoTabela,
    toggleOrdenacaoTabela,
  } = filtros;

  const hasActiveFilters =
    filtroModal.categories.length > 0 ||
    filtroModal.recurring ||
    Boolean(filtroModal.status && filtroModal.status !== "all") ||
    Boolean(filtroModal.tagIds && filtroModal.tagIds.length > 0);

  const handleSettle = async (item: Transacao) => {
    if (!item.id) return;
    setSettlingId(item.id);
    try {
      await dispatch(settleTransaction(item.id));
    } finally {
      setSettlingId(null);
    }
  };

  const renderMetaBadges = (item: Transacao) => {
    const showPending = item.status === 0;
    const showRefund = item.nature === 5;
    const showSettlement = item.nature === 3;
    const showCard = Boolean(item.creditCardName);
    const hasTags = Boolean(item.tags && item.tags.length > 0);

    if (!showPending && !showRefund && !showSettlement && !showCard && !hasTags) {
      return null;
    }

    return (
      <TxMetaBadges>
        {showPending && <TxMetaPill $variant="pending">Pendente</TxMetaPill>}
        {showRefund && <TxMetaPill $variant="refund">Estorno</TxMetaPill>}
        {showSettlement && <TxMetaPill $variant="card">Pgto. Fatura</TxMetaPill>}
        {showCard && (
          <TxMetaPill $variant="card">
            <FontAwesomeIcon icon={faCreditCard} aria-hidden="true" />
            {item.creditCardName}
          </TxMetaPill>
        )}
        {item.tags?.map((tag) => (
          <TxMetaPill key={tag.id} $variant="tag">
            #{tag.name}
          </TxMetaPill>
        ))}
      </TxMetaBadges>
    );
  };

  const { itemsPaginados, qtdRegistros, isMobile } = paginacao;
  const colSpanAtual = isMobile ? 4 : 5;

  const getAriaSort = (
    coluna: TiposColuna,
  ): "ascending" | "descending" | "none" => {
    if (ordenacaoTabela.isActive !== coluna) return "none";
    return ordenacaoTabela.type === "asc" ? "ascending" : "descending";
  };

  const valoresTituloTabela: ColunaTabela[] = !isMobile
    ? [
        { key: "data", label: "Data", className: "col-data" },
        { key: "descricao", label: "Descrição" },
        { key: "categoria", label: "Categoria", className: "col-categoria" },
        { key: "valor", label: "Valor", className: "col-valor" },
      ]
    : [
        { key: "descricao", label: "Descrição" },
        { key: "valor", label: "Valor", className: "col-valor" },
      ];

  const ComponenteHeaderTabela = (
    <tr>
      {isMobile && (
        <th className="col-icone" aria-sort={getAriaSort("data")}>
          <button
            type="button"
            className="th-sort-btn"
            aria-label="Ordenar por data"
            title="Ordenar por data"
            onClick={() => toggleOrdenacaoTabela("data")}
          >
            <StyledArrowFilter
              isActive={ordenacaoTabela.isActive === "data"}
              icon={faArrowDown}
              aria-hidden="true"
              className={
                ordenacaoTabela.isActive === "data" &&
                ordenacaoTabela.type === "asc"
                  ? "rotate"
                  : ""
              }
            />
          </button>
        </th>
      )}
      {valoresTituloTabela.map((t) => (
        <th
          key={t.key}
          className={t.className}
          aria-sort={getAriaSort(t.key)}
        >
          <button
            type="button"
            className="th-sort-btn"
            onClick={() => toggleOrdenacaoTabela(t.key)}
          >
            <span>{t.label}</span>
            <StyledArrowFilter
              isActive={ordenacaoTabela.isActive === t.key}
              icon={faArrowDown}
              aria-hidden="true"
              className={
                ordenacaoTabela.isActive === t.key &&
                ordenacaoTabela.type === "asc"
                  ? "rotate"
                  : ""
              }
            />
          </button>
        </th>
      ))}
      <th className="col-acoes">Ações</th>
    </tr>
  );

  const conteudoTabela = () => {
    if (statusPeriodo === "failed") {
      return (
        <tr className="table-state-row">
          <td colSpan={colSpanAtual}>
            <TableStateBox role="alert">
              <FontAwesomeIcon
                icon={faCircleExclamation}
                className="state-icon is-error"
                aria-hidden="true"
              />
              <p className="state-message is-error">
                {errorPeriodo || "Não foi possível carregar as transações."}
              </p>
              <Button
                type="button"
                variant="secondary"
                padding="small"
                onClick={recarregarPeriodo}
              >
                Tentar novamente
              </Button>
            </TableStateBox>
          </td>
        </tr>
      );
    }

    if (statusPeriodo === "loading") {
      return Array.from({ length: qtdRegistros }).map((_, index) => (
        <TableSkeletonRow key={index} columns={colSpanAtual} />
      ));
    }

    if (statusPeriodo === "succeeded" && itemsPaginados.length === 0) {
      const vazioPorFiltro = temFiltroAtivo && todosItemsPeriodo.length > 0;
      const tipoCriacao = tipo === "receita" ? "receita" : "despesa";

      return (
        <tr className="table-state-row">
          <td colSpan={colSpanAtual}>
            <TableStateBox role="status">
              <FontAwesomeIcon
                icon={faInbox}
                className="state-icon"
                aria-hidden="true"
              />
              <p className="state-message">
                {vazioPorFiltro
                  ? "Nenhuma transação encontrada para os filtros aplicados."
                  : "Nenhuma transação registrada neste período."}
              </p>
              {vazioPorFiltro ? (
                <Button
                  type="button"
                  variant="secondary"
                  padding="small"
                  onClick={limparTodosFiltros}
                >
                  Limpar filtros
                </Button>
              ) : (
                <Button
                  type="button"
                  variant={tipoCriacao === "receita" ? "primary" : "danger"}
                  padding="small"
                  icon="plus"
                  onClick={() => abrirNovaTransacao(tipoCriacao)}
                >
                  {tipoCriacao === "receita" ? "Nova Receita" : "Nova Despesa"}
                </Button>
              )}
            </TableStateBox>
          </td>
        </tr>
      );
    }

    if (isMobile) {
      return itemsPaginados.map((item) => (
        <Fragment key={item.id}>
          <tr className="data-wrapper">
            <td colSpan={4} className="tabular-nums">
              {formataDataExtenso(item.dataMovimentacao)}
            </td>
          </tr>
          <tr>
            <td className="icone col-icone">
              {item.categoria != null && item.categoria != undefined && (
                <Icone
                  background={item.categoria.cor.url}
                  tipoIcone={item.categoria.icone.url}
                />
              )}
            </td>
            <td>
              {limitarTexto(item.titulo)}
              <p className="cat">{item.categoria?.name || "Sem categoria"}</p>
              {renderMetaBadges(item)}
            </td>
            <td
              className={`tabular-nums ${item.type == TransactionType.Renda || item.nature === 5 ? "receita" : "despesa"}`}
            >
              {formatMoney(item.valor)}
            </td>
            <td>
              <TransactionRowActions
                item={item}
                settling={settlingId === item.id}
                onSettle={handleSettle}
                onRefund={setRefundTarget}
                onEdit={abrirDetalhes}
                onDelete={(target) => {
                  setIsDeleteModalOpen(true);
                  setItemSelecionado(target);
                }}
              />
            </td>
          </tr>
        </Fragment>
      ));
    }

    return itemsPaginados.map((item) => (
      <tr key={item.id}>
        <td className="tabular-nums">
          {toLocalDateIgnoreTimezone(item.dataMovimentacao)}
        </td>
        <td>
          {item.titulo}
          {renderMetaBadges(item)}
        </td>
        <td>
          {item.categoria != null && item.categoria != undefined ? (
            <div className="button-container categorias">
              <Icone
                background={item.categoria.cor.url}
                tipoIcone={item.categoria.icone.url}
              />
              <p>{item.categoria.name}</p>
            </div>
          ) : (
            <span className="sem-categoria">Sem categoria</span>
          )}
        </td>
        <td
          className={`tabular-nums ${item.type == TransactionType.Despesa && item.nature !== 5 ? "despesa" : "receita"}`}
        >
          {formatMoney(item.valor)}
        </td>
        <td>
          <TransactionRowActions
            item={item}
            settling={settlingId === item.id}
            onSettle={handleSettle}
            onRefund={setRefundTarget}
            onEdit={abrirDetalhes}
            onDelete={(target) => {
              setIsDeleteModalOpen(true);
              setItemSelecionado(target);
            }}
          />
        </td>
      </tr>
    ));
  };

  return (
    <TableWrapper>
      <TopoTabela
        tipo="transacoes"
        props={{
          changeType,
          limpaBusca,
          isMobile,
          tipoFiltro: tipo,
          busca,
          setIsFilterActive,
          hasActiveFilters,
          setBusca,
        }}
      />
      <StyledTable isMobile={isMobile}>
        <thead>{ComponenteHeaderTabela}</thead>
        <tbody>{conteudoTabela()}</tbody>
      </StyledTable>
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Confirmar exclusão"
        maxWidth="420px"
      >
        <Delete
          onClose={() => {
            setIsDeleteModalOpen(false);
            setItemSelecionado(null);
          }}
          item={itemSelecionado}
        />
      </Modal>
      <Modal
        isOpen={isFilterActive}
        onClose={() => setIsFilterActive(false)}
        title="Filtros e Ordenação"
        maxWidth="540px"
      >
        {isFilterActive && (
          <FilterSection
            despesa={despesa}
            receita={receita}
            activeFilters={filtroModal}
            onClose={() => setIsFilterActive(false)}
            onApplyFilters={(f) => {
              setFiltersModal(f);
              paginacao.primeiraPagina();
            }}
          />
        )}
      </Modal>
      <RefundTransactionModal
        key={refundTarget?.id ?? "closed"}
        target={refundTarget}
        onClose={() => setRefundTarget(null)}
      />
      <RodapeTabelas paginacao={paginacao} />
    </TableWrapper>
  );
};

export default TransacaoTabela;
