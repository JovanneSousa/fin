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
import { ALLOCATION_BUCKET_OPTIONS } from "../Planning/constants";
import { useToast } from "../../contexts/Toast/useToast";
import LoadingLocker from "../Planning/LoadingLocker";
import Feedback from "../Feedback";

interface EditCategoryProps {
  onClose?: () => void;
}

const EditCategory = ({ onClose }: EditCategoryProps) => {
  const colorRef = useRef<HTMLDivElement | null>(null);
  const iconRef = useRef<HTMLDivElement | null>(null);

  const [isColorSelectorVisible, setIsColorSelectorVisible] = useState(false);
  const [isIconSelectorVisible, setIsIconSelectorVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const { showSuccess, showError } = useToast();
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

  const corSelecionada = watch("colorId");
  const iconeSelecionado = watch("iconId");
  const tipoSelecionado = Number(watch("type"));
  const isCategoriaPadrao = Boolean(itemById.item?.isDefault);
  const isFetchingDetails = itemById.status === "loading";

  const onSubmit = async (data: CategoriaFormData) => {
    if (!itemById.item) return;

    setSubmitError(null);
    setSubmitting(true);
    try {
      const effectiveType = isCategoriaPadrao
        ? itemById.item.type
        : Number(data.type);
      const isExpense = effectiveType === TransactionType.Despesa;
      const normalizedBucket = isExpense
        ? (data.allocationBucket ?? null)
        : null;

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

      await atualizaCategoria.atualizarCategoria(payload, itemById.item.id);
      reset(payload);
      showSuccess("Categoria atualizada com sucesso!");
      onClose?.();
    } catch (err) {
      const message =
        typeof err === "string"
          ? err
          : err instanceof Error
            ? err.message
            : "Falha ao atualizar categoria.";
      setSubmitError(message);
      showError(message);
    } finally {
      setSubmitting(false);
    }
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
        colorId: itemById.item.color?.id ?? itemById.item.colorId,
        iconId: itemById.item.icon?.id ?? itemById.item.iconId,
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
      <LoadingLocker
        visible={submitting || isFetchingDetails}
        label={
          isFetchingDetails
            ? "Carregando categoria..."
            : "Atualizando categoria..."
        }
      />
      <Formulario size="small" onSubmit={handleSubmit(onSubmit)}>
        {(submitError || itemById.error) && (
          <Feedback
            type="form"
            typeMessage={{ categorys: "update" }}
            error={submitError ?? itemById.error ?? undefined}
          />
        )}
        <div className="input-wrapper">
          <label htmlFor="cat-name">Nome da Categoria</label>
          <input
            id="cat-name"
            type="text"
            disabled={isCategoriaPadrao || submitting}
            aria-invalid={Boolean(errors.name)}
            {...register("name")}
          />
          <span>{errors.name?.message}</span>
        </div>
        <div className="input-wrapper">
          <label htmlFor="categoria-desp">Tipo</label>
          <select
            id="categoria-desp"
            disabled={isCategoriaPadrao || submitting}
            {...register("type")}
          >
            <option value={TransactionType.Renda}>Receita</option>
            <option value={TransactionType.Despesa}>Despesa</option>
          </select>
          <span>
            {errors.type?.message ??
              (isCategoriaPadrao
                ? "Categoria padrão: apenas cor, ícone e classificação 50/30/20 podem ser personalizados."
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
              disabled={submitting}
              {...register("allocationBucket")}
            >
              <option value="">Sem classificação</option>
              {ALLOCATION_BUCKET_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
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
                      setValue("colorId", cor.id, { shouldValidate: true });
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
                          setValue("colorId", cor.id, { shouldValidate: true });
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
                  disabled={submitting}
                  onClick={() => {
                    setIsColorSelectorVisible(true);
                    setIsIconSelectorVisible(false);
                  }}
                  icon="plus"
                />
              </div>
            )}
            {errors.colorId?.message && (
              <span className="error-text" role="alert">
                {errors.colorId.message}
              </span>
            )}
          </div>
          <div className="flex column">
            <p className="label">Ícone da categoria:</p>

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
                  disabled={submitting}
                  onClick={() => {
                    setIsIconSelectorVisible(true);
                    setIsColorSelectorVisible(false);
                  }}
                  icon="plus"
                />
              </div>
            )}
            {errors.iconId?.message && (
              <span className="error-text" role="alert">
                {errors.iconId.message}
              </span>
            )}
          </div>
        </div>

        <Button
          padding="small"
          variant="primary"
          type="submit"
          disabled={submitting || isFetchingDetails}
        >
          {submitting ? "Atualizando..." : "Atualizar Categoria"}
        </Button>
      </Formulario>
    </>
  );
};

export default EditCategory;
