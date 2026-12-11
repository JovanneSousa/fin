import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMagnifyingGlass, faXmark } from "@fortawesome/free-solid-svg-icons";
import Button from "../../Button";
import { SearchFieldWrapper, StyledTopoTabela } from "../styles";
import { useFormNew } from "../../../contexts/FormNew/useFormNew";
import type { TopoTabelaCategoriaProps } from ".";

const TopoTabelaCategoria = ({
  props: { limpaBusca, isMobile, filter, setFilter, busca, setBusca },
  tipo,
}: TopoTabelaCategoriaProps) => {
  const { abreModal } = useFormNew();
  const temBuscaAtiva = busca.trim().length > 0;

  return (
    <StyledTopoTabela page={tipo}>
      <div className="toolbar-row">
        <div className="toolbar-left">
          <div className="category-tabs" role="group" aria-label="Tipo de categoria">
            <Button
              variant={filter === "despesa" ? "danger" : "secondary"}
              padding="small"
              type="button"
              aria-pressed={filter === "despesa"}
              onClick={() => setFilter("despesa")}
            >
              Despesa
            </Button>
            <Button
              variant={filter === "receita" ? "primary" : "secondary"}
              padding="small"
              type="button"
              aria-pressed={filter === "receita"}
              onClick={() => setFilter("receita")}
            >
              Receita
            </Button>
          </div>
        </div>

        <div className="toolbar-right">
          {!isMobile && (
            <Button
              className="toolbar-cta"
              variant="primary"
              padding="small"
              type="button"
              icon="plus"
              onClick={() => abreModal("categoria")}
            >
              Nova Categoria
            </Button>
          )}

          <SearchFieldWrapper>
            <input
              className="search"
              id="busca"
              type="text"
              aria-label="Pesquisar pelo nome da categoria"
              placeholder="Pesquise pelo nome da categoria"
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
    </StyledTopoTabela>
  );
};

export default TopoTabelaCategoria;
