import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useCategoryTable } from "../../Hooks/useCategoryTable";
import {
  CloseBox,
  DetailBox,
  StyledTable,
  TableWrapper,
} from "./styles";
import {
  faCircleInfo,
  faCircleXmark,
} from "@fortawesome/free-solid-svg-icons";
import { useState } from "react";
import RodapeTabelas from "./RodapeTabelas";
import Icone from "../Icone";
import ContainerCor from "../ContainerCor";
import { TableSkeletonRow } from "../Loader/TableSkeletonLoader";
import Feedback from "../Feedback";
import TopoTabela from "./TopoTabela";
import Modal from "../ModalContainer";
import { DeleteSection } from "../Delete/styles";
import Button from "../Button";
import { useTheme } from "styled-components";
import { colors } from "../../styles/cores";

export const CategoriaTabela = () => {
  const theme = useTheme();
  const {
    categorias,
    valorBusca,
    setValorBusca,
    abreBusca,
    fechaBusca,
    limpaBusca,
    isSearching,
    abrirDetalhes,
    categoriaParaExcluir,
    deleteCategoriaState,
    abrirModalExclusao,
    fecharModalExclusao,
    confirmarExclusao,
  } = useCategoryTable();

  const [filter, setFilter] = useState<"receita" | "despesa">("despesa");

  const {
    despesaPaginada: {
      itemsPaginados: despesa,
      linhas: { alturaLinha: alturaTabelaDespesa, tamanhoPadraoLinha },
      qtdRegistros: qtdRegistrosDespesa,
      isMobile,
    },
    receitaPaginada: {
      itemsPaginados: receita,
      linhas: { alturaLinha: alturaTabelaReceita },
      qtdRegistros: qtdRegistrosReceita,
    },
  } = categorias;

  const listaAtiva = filter === "despesa" ? despesa : receita;
  const isLoading = categorias.status == "loading";
  const isError = categorias.status == "failed";
  const isEmpty = categorias.status == "succeeded" && listaAtiva.length == 0;
  const errorMessage = categorias.error;
  const qtdRegistros = qtdRegistrosDespesa || qtdRegistrosReceita;

  const handleSetFilter = (novoFiltro: "receita" | "despesa") => {
    setFilter(novoFiltro);
    categorias.despesaPaginada.primeiraPagina();
    categorias.receitaPaginada.primeiraPagina();
  };

  const conteudoTabela = () => {
    if (isError) return <Feedback error={errorMessage} noButton={true} />;

    if (isLoading)
      return Array.from({ length: qtdRegistros }).map((_, index) => (
        <TableSkeletonRow key={index} columns={4} />
      ));

    if (isEmpty)
      return <Feedback info="Nenhum item encontrado" noButton={true} />;

    return listaAtiva.map((item) => (
      <tr key={item.id}>
        <td>{item.name}</td>
        <td>
          {item.icone && <Icone tipoIcone={item.icone.url} />}
        </td>
        <td>
          {item.cor && <ContainerCor cor={item.cor.url} />}
        </td>
        <td>
          <div className="button-container">
            <DetailBox onClick={() => abrirDetalhes(item.id)}>
              <FontAwesomeIcon icon={faCircleInfo} size="lg" />
            </DetailBox>
            <CloseBox onClick={() => abrirModalExclusao(item)}>
              <FontAwesomeIcon icon={faCircleXmark} size="lg" />
            </CloseBox>
          </div>
        </td>
      </tr>
    ));
  };

  return (
    <TableWrapper className="shadow">
      <TopoTabela
        tipo="categorias"
        props={{
          abreBusca,
          fechaBusca,
          limpaBusca,
          filter,
          isMobile,
          isSearching,
          setFilter: handleSetFilter,
          busca: valorBusca,
          setBusca: setValorBusca,
        }}
      />
      <StyledTable
        isMobile={isMobile}
        rowHeight={tamanhoPadraoLinha.toString()}
        tableHeight={
          filter == "despesa" ? alturaTabelaDespesa : alturaTabelaReceita
        }
      >
        <thead>
          <tr>
            <th>Nome</th>
            <th>Icone</th>
            <th>Cor</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>{conteudoTabela()}</tbody>
      </StyledTable>
      <Modal
        isOpen={categoriaParaExcluir !== null}
        onClose={fecharModalExclusao}
      >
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
                  bgColor={theme.lightGray}
                  children="Cancelar"
                  padding="small"
                />
                <Button
                  bgColor={colors.vermelho}
                  children={
                    deleteCategoriaState.loadingDelete
                      ? "Excluindo..."
                      : "Excluir"
                  }
                  padding="small"
                  type="button"
                  onClick={confirmarExclusao}
                />
              </div>
            </>
          )}
        </DeleteSection>
      </Modal>
      <RodapeTabelas
        paginacao={
          filter == "despesa"
            ? categorias.despesaPaginada
            : categorias.receitaPaginada
        }
      />
    </TableWrapper>
  );
};
