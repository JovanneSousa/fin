import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleExclamation,
  faInbox,
  faPenToSquare,
  faTrashCan,
} from "@fortawesome/free-solid-svg-icons";
import { useCategoryTable } from "../../Hooks/useCategoryTable";
import {
  RowActionButton,
  StyledTable,
  TableStateBox,
  TableWrapper,
} from "./styles";
import RodapeTabelas from "./RodapeTabelas";
import Icone from "../Icone";
import ContainerCor from "../ContainerCor";
import { TableSkeletonRow } from "../Loader/TableSkeletonLoader";
import Feedback from "../Feedback";
import TopoTabela from "./TopoTabela";
import Modal from "../ModalContainer";
import { DeleteSection } from "../Delete/styles";
import Button from "../Button";
import LoadingLocker from "../Planning/LoadingLocker";
import useCategory from "../../Hooks/useCategory";
import { useToast } from "../../contexts/Toast/useToast";
import { ALLOCATION_BUCKET_OPTIONS } from "../Planning/constants";
import type { CategoriaUpdatePayload } from "../../Store/reducers/categories";

export const CategoriaTabela = () => {
  const {
    categorias,
    valorBusca,
    temBuscaAtiva,
    setValorBusca,
    limpaBusca,
    recarregarCategorias,
    abrirNovaCategoria,
    abrirDetalhes,
    categoriaParaExcluir,
    deleteCategoriaState,
    abrirModalExclusao,
    fecharModalExclusao,
    confirmarExclusao,
  } = useCategoryTable();

  const { atualizaCategoria } = useCategory();
  const { showSuccess, showError } = useToast();

  const [filter, setFilter] = useState<"receita" | "despesa">("despesa");
  const [updatingBucketId, setUpdatingBucketId] = useState<string | null>(null);

  const isDespesaTab = filter === "despesa";
  const columnCount = isDespesaTab ? 5 : 4;

  const handleBucketChange = async (categoryId: string, rawValue: string) => {
    const bucket = rawValue === "" ? null : Number(rawValue);
    setUpdatingBucketId(categoryId);
    try {
      const payload: CategoriaUpdatePayload = {
        allocationBucket: bucket,
        clearAllocationBucket: bucket === null,
      };

      await atualizaCategoria.atualizarCategoria(payload, categoryId);
      recarregarCategorias();
      showSuccess("Classificação da categoria atualizada.");
    } catch {
      showError("Não foi possível atualizar a classificação da categoria.");
    } finally {
      setUpdatingBucketId(null);
    }
  };

  const {
    despesaPaginada: {
      itemsPaginados: despesa,
      qtdRegistros: qtdRegistrosDespesa,
      isMobile,
    },
    receitaPaginada: {
      itemsPaginados: receita,
      qtdRegistros: qtdRegistrosReceita,
    },
  } = categorias;

  const listaAtiva = filter === "despesa" ? despesa : receita;
  const isLoading = categorias.status === "loading";
  const isError = categorias.status === "failed";
  const isEmpty = categorias.status === "succeeded" && listaAtiva.length === 0;
  const errorMessage = categorias.error;
  const qtdRegistros = qtdRegistrosDespesa || qtdRegistrosReceita;

  const handleSetFilter = (novoFiltro: "receita" | "despesa") => {
    setFilter(novoFiltro);
    categorias.despesaPaginada.primeiraPagina();
    categorias.receitaPaginada.primeiraPagina();
  };

  const conteudoTabela = () => {
    if (isError) {
      return (
        <tr className="table-state-row">
          <td colSpan={columnCount}>
            <TableStateBox role="alert">
              <FontAwesomeIcon
                icon={faCircleExclamation}
                className="state-icon is-error"
                aria-hidden="true"
              />
              <p className="state-message is-error">
                {errorMessage || "Não foi possível carregar as categorias."}
              </p>
              <Button
                type="button"
                variant="secondary"
                padding="small"
                onClick={recarregarCategorias}
              >
                Tentar novamente
              </Button>
            </TableStateBox>
          </td>
        </tr>
      );
    }

    if (isLoading) {
      return Array.from({ length: qtdRegistros }).map((_, index) => (
        <TableSkeletonRow key={index} columns={columnCount} />
      ));
    }

    if (isEmpty) {
      return (
        <tr className="table-state-row">
          <td colSpan={columnCount}>
            <TableStateBox role="status">
              <FontAwesomeIcon
                icon={faInbox}
                className="state-icon"
                aria-hidden="true"
              />
              <p className="state-message">
                {temBuscaAtiva
                  ? "Nenhuma categoria encontrada para a busca atual."
                  : "Nenhuma categoria cadastrada nesta aba."}
              </p>
              {temBuscaAtiva ? (
                <Button
                  type="button"
                  variant="secondary"
                  padding="small"
                  onClick={limpaBusca}
                >
                  Limpar busca
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="primary"
                  padding="small"
                  icon="plus"
                  onClick={abrirNovaCategoria}
                >
                  Nova Categoria
                </Button>
              )}
            </TableStateBox>
          </td>
        </tr>
      );
    }

    return listaAtiva.map((item) => (
      <tr key={item.id}>
        <td>{item.name}</td>
        {isDespesaTab && (
          <td className="col-classificacao">
            <select
              className="allocation-inline-select"
              aria-label={`Classificação 50/30/20 de ${item.name}`}
              value={item.allocationBucket ?? ""}
              disabled={updatingBucketId === item.id}
              onChange={(e) => void handleBucketChange(item.id, e.target.value)}
            >
              <option value="">Sem classificação</option>
              {ALLOCATION_BUCKET_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </td>
        )}
        <td className="col-icone">
          {item.icon && <Icone tipoIcone={item.icon.url} />}
        </td>
        <td className="col-cor">
          {item.color && <ContainerCor cor={item.color.url} />}
        </td>
        <td>
          <div className="button-container">
            <RowActionButton
              type="button"
              $tone="edit"
              aria-label={`Editar categoria ${item.name}`}
              title="Editar categoria"
              onClick={() => abrirDetalhes(item.id)}
            >
              <FontAwesomeIcon icon={faPenToSquare} aria-hidden="true" />
            </RowActionButton>
            <RowActionButton
              type="button"
              $tone="delete"
              aria-label={`Excluir categoria ${item.name}`}
              title="Excluir categoria"
              onClick={() => abrirModalExclusao(item)}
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
        tipo="categorias"
        props={{
          limpaBusca,
          filter,
          isMobile,
          setFilter: handleSetFilter,
          busca: valorBusca,
          setBusca: setValorBusca,
        }}
      />
      <StyledTable isMobile={isMobile} className="categories-table">
        <thead>
          <tr>
            <th>Nome</th>
            {isDespesaTab && (
              <th className="col-classificacao">Classificação</th>
            )}
            <th className="col-icone">Ícone</th>
            <th className="col-cor">Cor</th>
            <th className="col-acoes">Ações</th>
          </tr>
        </thead>
        <tbody>{conteudoTabela()}</tbody>
      </StyledTable>
      <Modal
        isOpen={categoriaParaExcluir !== null}
        onClose={
          deleteCategoriaState.loadingDelete ? () => {} : fecharModalExclusao
        }
        title="Confirmar exclusão"
        maxWidth="420px"
      >
        <LoadingLocker
          visible={deleteCategoriaState.loadingDelete}
          label="Excluindo categoria..."
        />
        <DeleteSection>
            {categoriaParaExcluir && (
              <>
                {deleteCategoriaState.errorDelete && (
                  <Feedback
                    type="form"
                    typeMessage={{ categorys: "delete" }}
                    error={deleteCategoriaState.errorDelete}
                  />
                )}
                <p className="title-delete">Deseja excluir a categoria: </p>
                <p className="desp-name">{categoriaParaExcluir.name} ?</p>
                <div className="button-container">
                  <Button
                    type="button"
                    onClick={fecharModalExclusao}
                    variant="secondary"
                    padding="small"
                    disabled={deleteCategoriaState.loadingDelete}
                  >
                    Cancelar
                  </Button>
                  <Button
                    variant="danger"
                    padding="small"
                    type="button"
                    onClick={confirmarExclusao}
                    disabled={deleteCategoriaState.loadingDelete}
                  >
                    {deleteCategoriaState.loadingDelete
                      ? "Excluindo..."
                      : "Excluir"}
                  </Button>
                </div>
              </>
            )}
          </DeleteSection>
      </Modal>
      <RodapeTabelas
        paginacao={
          filter === "despesa"
            ? categorias.despesaPaginada
            : categorias.receitaPaginada
        }
      />
    </TableWrapper>
  );
};
