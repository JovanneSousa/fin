import { useMemo, useState } from "react";
import useCategory from "./useCategory";
import { usePaginacao } from "./usePaginacao";
import { useFormNew } from "../contexts/FormNew/useFormNew";
import { useToast } from "../contexts/Toast/useToast";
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
  const { showSuccess, showError } = useToast();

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

  const abrirDetalhes = (id: string) => {
    buscaPorId(id);
    abreModal("editCategoria");
  };

  const atualizaBusca = (valor: string) => {
    setValorBusca(valor);
    despesaPaginada.primeiraPagina();
    receitaPaginada.primeiraPagina();
  };

  const limpaBusca = () => {
    setValorBusca("");
    despesaPaginada.primeiraPagina();
    receitaPaginada.primeiraPagina();
  };

  const recarregarCategorias = () => {
    items.buscaCategorias();
  };

  const abrirNovaCategoria = () => {
    abreModal("categoria");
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
      showSuccess("Categoria excluída com sucesso.");
      setCategoriaParaExcluir(null);
    } catch (err) {
      const message =
        typeof err === "string"
          ? err
          : err instanceof Error
            ? err.message
            : "Não foi possível excluir a categoria.";
      showError(message);
    }
  };

  const temBuscaAtiva = valorBusca.trim().length > 0;
  const categorias = { ...items, despesaPaginada, receitaPaginada };

  return {
    categorias,
    valorBusca,
    temBuscaAtiva,
    abrirDetalhes,
    limpaBusca,
    recarregarCategorias,
    abrirNovaCategoria,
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
