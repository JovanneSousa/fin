import { faMagnifyingGlass, faXmark } from "@fortawesome/free-solid-svg-icons";
import Button from "../../Button";
import { StyledIcon, StyledTopoTabela } from "../styles";
import { useFormNew } from "../../../contexts/FormNew/useFormNew";
import type { TopoTabelaCategoriaProps } from ".";
import { useTheme } from "styled-components";
import { colors } from "../../../styles/cores";

const TopoTabelaCategoria = ({
  props: {
    fechaBusca,
    limpaBusca,
    isMobile,
    isSearching,
    abreBusca,

    filter,
    setFilter,
    busca,
    setBusca,
  },
  tipo,
}: TopoTabelaCategoriaProps) => {
  const { abreModal } = useFormNew();
  const theme = useTheme();
  const temBuscaAtiva = busca.trim().length > 0;

  return (
    <StyledTopoTabela
      isMobile={isMobile}
      onClick={fechaBusca}
      page={tipo}
      isSearching={isSearching || temBuscaAtiva}
    >
      <div
        className={`button-container seletor ${!isMobile || (isMobile && !isSearching) ? "" : "hidden"}`}
      >
        <Button
          bgColor={filter == "despesa" ? colors.vermelho : theme.lightGray}
          padding="small"
          type="button"
          onClick={() => setFilter("despesa")}
        >
          Despesa
        </Button>
        <Button
          bgColor={filter == "receita" ? colors.verde : theme.lightGray}
          padding="small"
          type="button"
          onClick={() => setFilter("receita")}
        >
          Receita
        </Button>
      </div>
      <form onSubmit={(e) => e.preventDefault()}>
        <div className="button-container">
          {!isMobile && (
            <Button
              bgColor={theme.lightGray}
              padding="small"
              type="button"
              icon="plus"
              onClick={() => abreModal("categoria")}
            >
              Nova Categoria
            </Button>
          )}
          <div
            className="input-wrapper"
            onClick={(e) => {
              e.stopPropagation();
              abreBusca();
            }}
          >
            <input
              className="search"
              id="busca"
              type="text"
              placeholder="Pesquise pelo nome da categoria"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
            {temBuscaAtiva ? (
              <StyledIcon
                title="Limpar busca"
                onClick={(e) => {
                  e.stopPropagation();
                  limpaBusca();
                }}
                icon={faXmark}
              />
            ) : (
              <label htmlFor="busca">
                <StyledIcon onClick={abreBusca} icon={faMagnifyingGlass} />
              </label>
            )}
          </div>
        </div>
      </form>
    </StyledTopoTabela>
  );
};

export default TopoTabelaCategoria;
