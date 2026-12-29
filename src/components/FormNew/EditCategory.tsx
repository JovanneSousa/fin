import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import Button from "../Button";
import {
  categoriaSchema,
  type CategoriaFormData,
} from "../../validations/categoriaSchema";
import Formulario from "../Formulario";
import ContainerCor from "../ContainerCor";
import Icone from "../Icone";
import { useEffect, useMemo, useRef, useState } from "react";
import useCategory from "../../Hooks/useCategory";
import SkeletonCustom from "../SkeletonCustom";
import useClickOutside from "../../Hooks/useClickOutside";
import { TransactionType } from "../../Utils/Enums/Transacao";
import { AllocationBucket } from "../../Store/reducers/planning";

const EditCategory = () => {
  const colorRef = useRef<HTMLDivElement | null>(null);
  const iconRef = useRef<HTMLDivElement | null>(null);

  const [isColorSelectorVisible, setIsColorSelectorVisible] = useState(false);
  const [isIconSelectorVisible, setIsIconSelectorVisible] = useState(false);
  useClickOutside([
    {
      ref: colorRef,
      isOpen: isColorSelectorVisible,
      onClose: () => setIsColorSelectorVisible(false),
    },
    {
      ref: iconRef,
      isOpen: isIconSelectorVisible,
      onClose: () => setIsIconSelectorVisible(false),
    },
  ]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    reset,
    watch,
  } = useForm({
    resolver: yupResolver(categoriaSchema),
  });

  const {
    icone,
    buscarIcones,
    cores,
    buscarCores,
    itemById,
    atualizaCategoria,
  } = useCategory();

  const corSelecionada = watch("corId");
  const iconeSelecionado = watch("iconId");
  const tipoSelecionado = Number(watch("type"));
  const isCategoriaPadrao = Boolean(itemById.item?.isDefault);

  const onSubmit = (data: CategoriaFormData) => {
    if (!itemById.item) return;

    const effectiveType = isCategoriaPadrao
      ? itemById.item.type
      : Number(data.type);
    const isExpense = effectiveType === TransactionType.Despesa;
    const normalizedBucket = isExpense ? (data.allocationBucket ?? null) : null;

    const payload: CategoriaFormData = {
      ...(isCategoriaPadrao
        ? {
            ...data,
            name: itemById.item.name,
            type: itemById.item.type,
          }
        : data),
      allocationBucket: normalizedBucket,
      clearAllocationBucket: isExpense && normalizedBucket === null,
    };

    atualizaCategoria
      .atualizarCategoria(payload, itemById.item.id)
      .then(() => reset(payload));
  };

  const iconeIsLoading = icone.status == "loading";
  const iconeIsError = icone.status == "failed";
  const iconeIsEmpy = icone.item.length == 0;
  const iconeHasData = icone.item.length > 0;

  const corIsLoading = cores.status == "loading";
  const corIsError = cores.status == "failed";
  const corIsEmpty = cores.item.length == 0;
  const corHasData = cores.item.length > 0;

  useEffect(() => {
    if (icone.status == "idle") buscarIcones();
  }, [icone.status, buscarIcones]);

  useEffect(() => {
    if (cores.status == "idle") buscarCores();
  }, [cores.status, buscarCores]);

  useEffect(() => {
    if (itemById.item) {
      reset({
        corId: itemById.item.cor?.id ?? itemById.item.corId,
        iconId: itemById.item.icone?.id ?? itemById.item.iconId,
        name: itemById.item.name,
        type: itemById.item.type,
        allocationBucket: itemById.item.allocationBucket ?? null,
      });
    }
  }, [itemById.item, reset]);

  const coresOrdenadas = useMemo(() => {
    if (!corSelecionada) return cores.item;

    return [
      ...cores.item.filter((c) => c.id === corSelecionada),
      ...cores.item.filter((c) => c.id !== corSelecionada),
    ];
  }, [cores.item, corSelecionada]);

  const iconesOrdenados = useMemo(() => {
    if (!iconeSelecionado) return icone.item;
    return [
      ...icone.item.filter((i) => i.id === iconeSelecionado),
      ...icone.item.filter((i) => i.id !== iconeSelecionado),
    ];
  }, [icone.item, iconeSelecionado]);

  return (
    <>
      <Formulario size="small" onSubmit={handleSubmit(onSubmit)}>
        <div className="input-wrapper">
          <label htmlFor="cat-name">Nome da Categoria</label>
          <input
            id="cat-name"
            type="text"
            disabled={isCategoriaPadrao}
            {...register("name")}
          />
          <span>{errors.name?.message}</span>
        </div>
        <div className="input-wrapper">
          <label htmlFor="categoria-desp">Tipo</label>
          <select
            id="categoria-desp"
            disabled={isCategoriaPadrao}
            {...register("type")}
          >
            <option value={TransactionType.Renda}>Receita</option>
            <option value={TransactionType.Despesa}>Despesa</option>
          </select>
          <span>
            {errors.type?.message ??
              (isCategoriaPadrao
                ? "Categoria padrão: apenas cor e ícone podem ser personalizados."
                : undefined)}
          </span>
        </div>
        {(isCategoriaPadrao
          ? itemById.item?.type === TransactionType.Despesa
          : tipoSelecionado === TransactionType.Despesa) && (
          <div className="input-wrapper">
            <label htmlFor="edit-cat-allocation-bucket">
              Balde 50/30/20 (opcional)
            </label>
            <select
              id="edit-cat-allocation-bucket"
              {...register("allocationBucket")}
            >
              <option value="">Sem classificação</option>
              <option value={AllocationBucket.Essential}>Essenciais</option>
              <option value={AllocationBucket.Want}>Desejos</option>
              <option value={AllocationBucket.Savings}>Poupança</option>
            </select>
            <span />
          </div>
        )}
        <div className="flex">
          <div className="flex column">
            <p className="label">Cor da categoria:</p>
            {corIsLoading && (
              <div className="items">
                <SkeletonCustom circle largura="36px" altura="36px" />
                <SkeletonCustom circle largura="36px" altura="36px" />
                <SkeletonCustom circle largura="36px" altura="36px" />
                <SkeletonCustom circle largura="36px" altura="36px" />
              </div>
            )}

            {(corIsError || corIsEmpty) && <p>{cores.error}</p>}

            {corHasData && (
              <div className="items">
                {coresOrdenadas.slice(0, 3).map((cor, index) => (
                  <ContainerCor
                    className={`${corSelecionada == cor.id ? "is-active" : ""}`}
                    onClick={() => {
                      setValue("corId", cor.id, { shouldValidate: true });
                    }}
                    key={index}
                    cor={cor.url}
                  />
                ))}
                <div
                  ref={colorRef}
                  className={`all-items shadow ${isColorSelectorVisible ? "is-visible" : ""}`}
                >
                  {coresOrdenadas
                    .slice()
                    .sort((a, b) => {
                      if (a.id === corSelecionada) return -1;
                      if (b.id === corSelecionada) return 1;
                      return 0;
                    })
                    .map((cor, index) => (
                      <ContainerCor
                        className={`${corSelecionada == cor.id ? "is-active" : ""}`}
                        onClick={() => {
                          setValue("corId", cor.id, { shouldValidate: true });
                          setIsColorSelectorVisible(false);
                        }}
                        key={index}
                        cor={cor.url}
                      />
                    ))}
                </div>
                <Button
                  className="more-picker-btn"
                  type="button"
                  padding="small"
                  variant="secondary"
                  aria-label="Mais opções de cor"
                  title="Mais cores"
                  onClick={() => {
                    setIsColorSelectorVisible(true);
                    setIsIconSelectorVisible(false);
                  }}
                  icon="plus"
                />
              </div>
            )}
          </div>
          <div className="flex column">
            <p className="label">Icone da categoria:</p>

            {(iconeIsError || iconeIsEmpy) && <p>{icone.error}</p>}

            {iconeIsLoading && (
              <div className="items">
                <SkeletonCustom circle largura="36px" altura="36px" />
                <SkeletonCustom circle largura="36px" altura="36px" />
                <SkeletonCustom circle largura="36px" altura="36px" />
                <SkeletonCustom circle largura="36px" altura="36px" />
              </div>
            )}

            {iconeHasData && (
              <div className="items">
                {iconesOrdenados.slice(0, 3).map((icone) => (
                  <Icone
                    onClick={() => {
                      setValue("iconId", icone.id, { shouldValidate: true });
                    }}
                    className={`${iconeSelecionado == icone.id ? "is-active" : ""}`}
                    key={icone.id}
                    tipoIcone={icone.url}
                  />
                ))}
                <div
                  ref={iconRef}
                  className={`all-items shadow ${isIconSelectorVisible ? "is-visible" : ""}`}
                >
                  {iconesOrdenados.map((icone) => (
                    <Icone
                      onClick={() => {
                        setValue("iconId", icone.id, {
                          shouldValidate: true,
                        });
                        setIsIconSelectorVisible(false);
                      }}
                      className={`${iconeSelecionado == icone.id ? "is-active" : ""}`}
                      key={icone.id}
                      tipoIcone={icone.url}
                    />
                  ))}
                </div>
                <Button
                  className="more-picker-btn"
                  type="button"
                  padding="small"
                  variant="secondary"
                  aria-label="Mais opções de ícone"
                  title="Mais ícones"
                  onClick={() => {
                    setIsIconSelectorVisible(true);
                    setIsColorSelectorVisible(false);
                  }}
                  icon="plus"
                />
              </div>
            )}
          </div>
        </div>

        <Button padding="small" variant="primary" type="submit">
          Atualizar Categoria
        </Button>
      </Formulario>
    </>
  );
};

export default EditCategory;
