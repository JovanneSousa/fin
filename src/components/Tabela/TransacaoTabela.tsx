import { Fragment, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowDown,
  faCircleExclamation,
  faInbox,
  faPenToSquare,
  faTrashCan,
} from "@fortawesome/free-solid-svg-icons";
import {
  formatCurrency,
  limitarTexto,
  toLocalDateIgnoreTimezone,
} from "../../Utils";
import {
  RowActionButton,
  StyledArrowFilter,
  StyledTable,
  TableStateBox,
  TableWrapper,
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

interface ColunaTabela {
  key: TiposColuna;
  label: string;
  className?: string;
}

const TransacaoTabela = () => {
  const [isFilterActive, setIsFilterActive] = useState(false);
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
    filtroModal.categories.length > 0 || filtroModal.recurring;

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
            </td>
            <td
              className={`tabular-nums ${item.type == TransactionType.Renda ? "receita" : "despesa"}`}
            >
              {formatCurrency(item.valor)}
            </td>
            <td>
              <div className="button-container">
                <RowActionButton
                  type="button"
                  $tone="edit"
                  aria-label={`Editar transação ${item.titulo}`}
                  title="Editar transação"
                  onClick={() => abrirDetalhes(item.id!)}
                >
                  <FontAwesomeIcon icon={faPenToSquare} aria-hidden="true" />
                </RowActionButton>
                <RowActionButton
                  type="button"
                  $tone="delete"
                  aria-label={`Excluir transação ${item.titulo}`}
                  title="Excluir transação"
                  onClick={() => {
                    setIsDeleteModalOpen(true);
                    setItemSelecionado(item);
                  }}
                >
                  <FontAwesomeIcon icon={faTrashCan} aria-hidden="true" />
                </RowActionButton>
              </div>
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
        <td>{item.titulo}</td>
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
          className={`tabular-nums ${item.type == TransactionType.Despesa ? "despesa" : "receita"}`}
        >
          {formatCurrency(item.valor)}
        </td>
        <td>
          <div className="button-container">
            <RowActionButton
              type="button"
              $tone="edit"
              aria-label={`Editar transação ${item.titulo}`}
              title="Editar transação"
              onClick={() => abrirDetalhes(item.id!)}
            >
              <FontAwesomeIcon icon={faPenToSquare} aria-hidden="true" />
            </RowActionButton>
            <RowActionButton
              type="button"
              $tone="delete"
              aria-label={`Excluir transação ${item.titulo}`}
              title="Excluir transação"
              onClick={() => {
                setIsDeleteModalOpen(true);
                setItemSelecionado(item);
              }}
            >
              <FontAwesomeIcon icon={faTrashCan} aria-hidden="true" />
            </RowActionButton>
          </div>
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
      <RodapeTabelas paginacao={paginacao} />
    </TableWrapper>
  );
};

export default TransacaoTabela;
