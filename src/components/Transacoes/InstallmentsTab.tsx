import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrashCan } from "@fortawesome/free-solid-svg-icons";
import type { AppDispatch, RootReducer } from "../../Store";
import {
  deleteInstallmentPlan,
  fetchInstallments,
} from "../../Store/reducers/installments";
import { formatCurrency } from "../../Utils";
import * as S from "./Phase0Styles";

const InstallmentsTab = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { items, status, error, deletingId } = useSelector(
    (state: RootReducer) => state.installments,
  );
  const [confirmId, setConfirmId] = useState<string | null>(null);

  useEffect(() => {
    if (status === "idle") {
      dispatch(fetchInstallments());
    }
  }, [dispatch, status]);

  const handleConfirmDelete = async (id: string) => {
    await dispatch(deleteInstallmentPlan(id));
    setConfirmId(null);
  };

  return (
    <S.PanelCard aria-label="Gerenciamento de parcelamentos">
      <S.PanelTopRow>
        <S.PanelTitle>Parcelamentos</S.PanelTitle>
      </S.PanelTopRow>

      {error && (
        <S.ErrorBanner role="alert">
          <span>{error}</span>
          <S.GhostIconButton
            type="button"
            aria-label="Tentar novamente"
            title="Tentar novamente"
            onClick={() => dispatch(fetchInstallments())}
          >
            Tentar novamente
          </S.GhostIconButton>
        </S.ErrorBanner>
      )}

      {status === "loading" && items.length === 0 ? (
        <S.EmptyBox>Carregando parcelamentos...</S.EmptyBox>
      ) : items.length === 0 ? (
        <S.EmptyBox>
          <span>Nenhum plano de parcelamento cadastrado.</span>
        </S.EmptyBox>
      ) : (
        <S.ItemList>
          {items.map((plan) => {
            const busy = deletingId === plan.id;
            return (
              <S.ItemRow key={plan.id}>
                <S.ItemMeta>
                  <S.ItemTitle>{plan.originalDescription}</S.ItemTitle>
                  <S.ItemSub>
                    {plan.categoryName ?? "Sem categoria"} • {plan.settledInstallments}/
                    {plan.totalInstallments} pagas
                  </S.ItemSub>
                </S.ItemMeta>

                <S.ActionsGroup>
                  <S.MoneyValue $tone="expense">
                    {formatCurrency(plan.totalAmount)}
                  </S.MoneyValue>

                  {confirmId === plan.id ? (
                    <>
                      <S.PrimaryActionButton
                        type="button"
                        disabled={busy}
                        onClick={() => handleConfirmDelete(plan.id)}
                      >
                        Confirmar exclusão
                      </S.PrimaryActionButton>
                      <S.GhostIconButton
                        type="button"
                        aria-label="Cancelar exclusão"
                        title="Cancelar exclusão"
                        onClick={() => setConfirmId(null)}
                      >
                        Cancelar
                      </S.GhostIconButton>
                    </>
                  ) : (
                    <S.GhostIconButton
                      type="button"
                      $danger
                      disabled={busy}
                      aria-label={`Excluir parcelamento ${plan.originalDescription}`}
                      title="Excluir parcelamento"
                      onClick={() => setConfirmId(plan.id)}
                    >
                      <FontAwesomeIcon icon={faTrashCan} aria-hidden="true" />
                    </S.GhostIconButton>
                  )}
                </S.ActionsGroup>
              </S.ItemRow>
            );
          })}
        </S.ItemList>
      )}
    </S.PanelCard>
  );
};

export default InstallmentsTab;
