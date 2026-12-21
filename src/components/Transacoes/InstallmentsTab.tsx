import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleExclamation,
  faRotateRight,
  faTrashCan,
} from "@fortawesome/free-solid-svg-icons";
import type { AppDispatch, RootReducer } from "../../Store";
import {
  deleteInstallmentPlan,
  fetchInstallments,
  type InstallmentPlanItem,
} from "../../Store/reducers/installments";
import { usePrivacy } from "../../contexts/Privacy/usePrivacy";
import SkeletonCustom from "../SkeletonCustom";
import * as S from "./Phase0Styles";

const InstallmentsTab = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { formatMoney } = usePrivacy();
  const { items, status, error, deletingId } = useSelector(
    (state: RootReducer) => state.installments,
  );
  const [confirmId, setConfirmId] = useState<string | null>(null);

  useEffect(() => {
    if (status === "idle") {
      dispatch(fetchInstallments());
    }
  }, [dispatch, status]);

  const isFailed = status === "failed" || Boolean(error);

  const handleConfirmDelete = async (id: string) => {
    await dispatch(deleteInstallmentPlan(id));
    setConfirmId(null);
  };

  const renderActions = (plan: InstallmentPlanItem) => {
    const busy = deletingId === plan.id;
    if (confirmId === plan.id) {
      return (
        <S.ActionsGroup>
          <S.PrimaryActionButton
            type="button"
            disabled={busy}
            onClick={() => handleConfirmDelete(plan.id)}
          >
            Confirmar
          </S.PrimaryActionButton>
          <S.SecondaryActionButton type="button" onClick={() => setConfirmId(null)}>
            Cancelar
          </S.SecondaryActionButton>
        </S.ActionsGroup>
      );
    }

    return (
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
    );
  };

  return (
    <S.PanelSurface aria-label="Gerenciamento de parcelamentos">
      <S.PanelHeader>
        <S.PanelTitle>Parcelamentos</S.PanelTitle>
      </S.PanelHeader>

      {isFailed ? (
        <S.ErrorStateBox role="alert">
          <FontAwesomeIcon icon={faCircleExclamation} size="lg" aria-hidden="true" />
          <strong>{error ?? "Não foi possível carregar os parcelamentos."}</strong>
          <S.SecondaryActionButton type="button" onClick={() => dispatch(fetchInstallments())}>
            <FontAwesomeIcon icon={faRotateRight} aria-hidden="true" />
            Tentar novamente
          </S.SecondaryActionButton>
        </S.ErrorStateBox>
      ) : status === "loading" && items.length === 0 ? (
        <>
          <S.DesktopTableWrapper aria-busy="true" aria-label="Carregando parcelamentos">
            <S.DataTable>
              <thead>
                <tr>
                  <th>Descrição</th>
                  <th>Categoria</th>
                  <th>Progresso</th>
                  <th className="col-right">Valor total</th>
                  <th className="col-center">Ações</th>
                </tr>
              </thead>
              <tbody>
                {[0, 1, 2, 3].map((row) => (
                  <tr key={row}>
                    <td>
                      <SkeletonCustom altura="16px" largura="140px" borderRadius="6px" />
                    </td>
                    <td>
                      <SkeletonCustom altura="16px" largura="96px" borderRadius="6px" />
                    </td>
                    <td>
                      <SkeletonCustom altura="18px" largura="140px" borderRadius="6px" />
                    </td>
                    <td className="col-right">
                      <SkeletonCustom altura="16px" largura="84px" borderRadius="6px" />
                    </td>
                    <td className="col-center">
                      <SkeletonCustom altura="28px" largura="36px" borderRadius="8px" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </S.DataTable>
          </S.DesktopTableWrapper>

          <S.MobileCardList aria-busy="true" aria-label="Carregando parcelamentos">
            {[0, 1, 2].map((row) => (
              <S.MobileCard key={row}>
                <S.MobileCardHeader>
                  <SkeletonCustom altura="18px" largura="150px" borderRadius="6px" />
                  <SkeletonCustom altura="18px" largura="84px" borderRadius="6px" />
                </S.MobileCardHeader>
                <SkeletonCustom altura="12px" largura="100%" borderRadius="999px" />
                <S.MobileCardFooter>
                  <SkeletonCustom altura="14px" largura="80px" borderRadius="6px" />
                  <SkeletonCustom altura="36px" largura="44px" borderRadius="8px" />
                </S.MobileCardFooter>
              </S.MobileCard>
            ))}
          </S.MobileCardList>
        </>
      ) : items.length === 0 ? (
        <S.StateBox>
          <span>Nenhum plano de parcelamento cadastrado.</span>
        </S.StateBox>
      ) : (
        <>
          <S.DesktopTableWrapper>
            <S.DataTable>
              <thead>
                <tr>
                  <th>Descrição</th>
                  <th>Categoria</th>
                  <th>Progresso</th>
                  <th className="col-right">Valor total</th>
                  <th className="col-center">Ações</th>
                </tr>
              </thead>
              <tbody>
                {items.map((plan) => {
                  const percent =
                    plan.totalInstallments > 0
                      ? (plan.settledInstallments / plan.totalInstallments) * 100
                      : 0;
                  return (
                    <tr key={plan.id}>
                      <td>
                        <S.ItemTitle>{plan.originalDescription}</S.ItemTitle>
                      </td>
                      <td>
                        <S.ItemSub>{plan.categoryName ?? "Sem categoria"}</S.ItemSub>
                      </td>
                      <td>
                        <S.ProgressCell>
                          <S.ItemSub>
                            {plan.settledInstallments}/{plan.totalInstallments} pagas
                          </S.ItemSub>
                          <S.ProgressTrack>
                            <S.ProgressFill $percent={percent} />
                          </S.ProgressTrack>
                        </S.ProgressCell>
                      </td>
                      <td className="col-right">
                        <S.MoneyValue $tone="expense">
                          {formatMoney(plan.totalAmount)}
                        </S.MoneyValue>
                      </td>
                      <td className="col-center">{renderActions(plan)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </S.DataTable>
          </S.DesktopTableWrapper>

          <S.MobileCardList>
            {items.map((plan) => {
              const percent =
                plan.totalInstallments > 0
                  ? (plan.settledInstallments / plan.totalInstallments) * 100
                  : 0;
              return (
                <S.MobileCard key={plan.id}>
                  <S.MobileCardHeader>
                    <div>
                      <S.ItemTitle>{plan.originalDescription}</S.ItemTitle>
                      <div>
                        <S.ItemSub>{plan.categoryName ?? "Sem categoria"}</S.ItemSub>
                      </div>
                    </div>
                    <S.MoneyValue $tone="expense">{formatMoney(plan.totalAmount)}</S.MoneyValue>
                  </S.MobileCardHeader>

                  <S.ProgressCell>
                    <S.ItemSub>
                      {plan.settledInstallments}/{plan.totalInstallments} pagas
                    </S.ItemSub>
                    <S.ProgressTrack>
                      <S.ProgressFill $percent={percent} />
                    </S.ProgressTrack>
                  </S.ProgressCell>

                  <S.MobileCardFooter>
                    <S.ItemSub>Plano ativo</S.ItemSub>
                    {renderActions(plan)}
                  </S.MobileCardFooter>
                </S.MobileCard>
              );
            })}
          </S.MobileCardList>
        </>
      )}
    </S.PanelSurface>
  );
};

export default InstallmentsTab;
