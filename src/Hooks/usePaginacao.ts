import { useState } from "react";
import useIsMobile from "./useIsMobile";

export type QtdRegistros = 5 | 10 | 25 | 50 | 100;

export const usePaginacao = <T>(itemsFiltrados: T[]) => {
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [qtdRegistros, setQtdRegistros] = useState<QtdRegistros>(5);

  const totalPaginas = Math.ceil(itemsFiltrados.length / qtdRegistros);
  const paginaSegura =
    totalPaginas === 0 ? 1 : Math.min(paginaAtual, totalPaginas);

  const inicio = (paginaSegura - 1) * qtdRegistros;
  const fim = inicio + qtdRegistros;

  const itemsPaginados = itemsFiltrados.slice(inicio, fim);
  const estaNaPrimeiraPagina = paginaSegura === 1;
  const estaNaUltimaPagina = totalPaginas <= 1 || paginaSegura === totalPaginas;

  const paginaAnterior = () => {
    setPaginaAtual((prev) => Math.max(Math.min(prev, totalPaginas) - 1, 1));
  };

  const proximaPagina = () => {
    setPaginaAtual((prev) => Math.min(prev + 1, Math.max(totalPaginas, 1)));
  };

  const primeiraPagina = () => {
    setPaginaAtual(1);
  };

  const ultimaPagina = () => {
    setPaginaAtual(Math.max(totalPaginas, 1));
  };

  const changeQtdRegistros = (qtd: QtdRegistros) => {
    setQtdRegistros(qtd);
    setPaginaAtual(1);
  };

  const isMobile = useIsMobile();

  const tamanhoPadraoLinha = isMobile ? 61 : 56;
  const tamanhoTopoLinha = isMobile ? 23 : 0;

  const alturaLinha =
    itemsPaginados.length == 0
      ? `${3 * tamanhoPadraoLinha}px`
      : `${itemsPaginados.length * (tamanhoPadraoLinha + tamanhoTopoLinha)}px`;

  const linhas = {
    alturaLinha,
    tamanhoPadraoLinha,
    linhasTotais: itemsFiltrados.length,
    linhasAtuais: {
      inicio: itemsFiltrados.length === 0 ? 0 : (paginaSegura - 1) * qtdRegistros + 1,
      fim: Math.min(paginaSegura * qtdRegistros, itemsFiltrados.length),
    },
  };

  return {
    ultimaPagina,
    primeiraPagina,
    proximaPagina,
    paginaAnterior,
    changeQtdRegistros,
    qtdRegistros,
    linhas,
    itemsPaginados,
    estaNaPrimeiraPagina,
    estaNaUltimaPagina,
    isMobile,
  };
};
