import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMagnifyingGlass, faXmark } from "@fortawesome/free-solid-svg-icons";
import Button from "../../Button";
import Seletor from "../../Seletor";
import { SearchFieldWrapper, StyledTopoTabela } from "../styles";
import { useFormNew } from "../../../contexts/FormNew/useFormNew";
import type { TopoTabelaTransacaoProps } from ".";

const TopoTabelaTransacao = ({
  props: {
    changeType,
    limpaBusca,
    isMobile,
    tipoFiltro,
    busca,
    setIsFilterActive,
    hasActiveFilters,
    setBusca,
  },
  tipo,
}: TopoTabelaTransacaoProps) => {
  const { abreModal } = useFormNew();
  const temBuscaAtiva = busca.trim().length > 0;

  const quickCreateButton = {
    receita: (
      <Button
        className="toolbar-cta"
        variant="primary"
        padding="small"
        type="button"
        icon="plus"
        onClick={() => abreModal("receita")}
      >
        Nova Receita
      </Button>
    ),
    despesa: (
      <Button
        className="toolbar-cta"
        variant="danger"
        padding="small"
        type="button"
        icon="plus"
        onClick={() => abreModal("despesa")}
      >
        Nova Despesa
      </Button>
    ),
  };

  return (
    <StyledTopoTabela page={tipo}>
      <div className="toolbar-row">
        <div className="toolbar-left">
          <div className="input-wrapper type-select-wrapper">
            <select
              id="tipo"
              aria-label="Filtrar transações por tipo"
              value={tipoFiltro}
              onChange={(e) =>
                changeType(e.target.value as "todos" | "despesa" | "receita")
              }
            >
              <option value="todos">Todos</option>
              <option value="despesa">Despesas</option>
              <option value="receita">Receitas</option>
            </select>
          </div>

          <Button
            className="transacao"
            type="button"
            variant={hasActiveFilters ? "primary" : "secondary"}
            icon="filter"
            aria-label={
              hasActiveFilters
                ? "Filtros avançados (ativos)"
                : "Filtros avançados"
            }
            title={
              hasActiveFilters
                ? "Filtros avançados (ativos)"
                : "Filtros avançados"
            }
            onClick={() => setIsFilterActive(true)}
          />
        </div>

        <div className="toolbar-right">
          {tipoFiltro !== "todos" && !isMobile && quickCreateButton[tipoFiltro]}

          <SearchFieldWrapper>
            <input
              className="search"
              id="busca"
              type="text"
              aria-label="Pesquisar transações por descrição, categoria ou valor"
              placeholder="Pesquise por descrição, categoria ou valor"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
            {temBuscaAtiva ? (
              <button
                type="button"
                className="search-clear-btn"
                aria-label="Limpar busca"
                title="Limpar busca"
                onClick={limpaBusca}
              >
                <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
              </button>
            ) : (
              <FontAwesomeIcon
                icon={faMagnifyingGlass}
                className="search-indicator"
                aria-hidden="true"
              />
            )}
          </SearchFieldWrapper>
        </div>
      </div>

      <Seletor page={tipo} />
    </StyledTopoTabela>
  );
};

export default TopoTabelaTransacao;
