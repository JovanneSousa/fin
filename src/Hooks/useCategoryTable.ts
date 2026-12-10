import { useMemo, useState } from "react";
import useCategory from "./useCategory";
import { usePaginacao } from "./usePaginacao";
import { useFormNew } from "../contexts/FormNew/useFormNew";
import { normalizaTexto } from "../Utils/text";
import type { Category } from "../Store/reducers/categories";

export const useCategoryTable = () => {
  const {
    categorias: items,
    buscaPorId,
    deletarCategoria,
    deleteCategoriaState,
  } = useCategory();

  const { abreModal } = useFormNew();

  const [isSearching, setIsSearching] = useState(false);
  const [valorBusca, setValorBusca] = useState("");
  const [categoriaParaExcluir, setCategoriaParaExcluir] =
    useState<Category | null>(null);

  const despesaFiltrada = useMemo(() => {
    if (!valorBusca.trim()) return items.despesa;
    const termo = normalizaTexto(valorBusca);
    return items.despesa.filter((c) => normalizaTexto(c.name).includes(termo));
  }, [items.despesa, valorBusca]);

  const receitaFiltrada = useMemo(() => {
    if (!valorBusca.trim()) return items.receita;
    const termo = normalizaTexto(valorBusca);
    return items.receita.filter((c) => normalizaTexto(c.name).includes(termo));
  }, [items.receita, valorBusca]);

  const despesaPaginada = usePaginacao(despesaFiltrada);
  const receitaPaginada = usePaginacao(receitaFiltrada);

  const abreBusca = () => {
    setIsSearching(true);
  };

  const abrirDetalhes = (id: string) => {
    buscaPorId(id);
    abreModal("editCategoria");
  };

  const atualizaBusca = (valor: string) => {
    setValorBusca(valor);
    setIsSearching(true);
    despesaPaginada.primeiraPagina();
    receitaPaginada.primeiraPagina();
  };

  const fechaBusca = () => {
    if (isSearching && !valorBusca.trim()) {
      setIsSearching(false);
    }
  };

  const limpaBusca = () => {
    setValorBusca("");
    setIsSearching(false);
    despesaPaginada.primeiraPagina();
    receitaPaginada.primeiraPagina();
  };

  const abrirModalExclusao = (categoria: Category) => {
    deleteCategoriaState.limparErroExclusao();
    setCategoriaParaExcluir(categoria);
  };

  const fecharModalExclusao = () => {
    deleteCategoriaState.limparErroExclusao();
    setCategoriaParaExcluir(null);
  };

  const confirmarExclusao = async () => {
    if (!categoriaParaExcluir) return;
    try {
      await deletarCategoria(categoriaParaExcluir.id);
      setCategoriaParaExcluir(null);
    } catch {
      // Erro exibido pelo Feedback usando deleteCategoriaState.errorDelete
    }
  };

  const categorias = { ...items, despesaPaginada, receitaPaginada };

  return {
    categorias,
    valorBusca,
    isSearching,
    abrirDetalhes,
    abreBusca,
    fechaBusca,
    limpaBusca,
    setValorBusca: atualizaBusca,
    deletarCategoria,
    categoriaParaExcluir,
    deleteCategoriaState,
    abrirModalExclusao,
    fecharModalExclusao,
    confirmarExclusao,
  };
};

export type UseTableCategoryReturn = ReturnType<typeof useCategoryTable>;
