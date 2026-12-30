import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleExclamation,
  faRotateRight,
  faTrashCan,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import type { AppDispatch, RootReducer } from "../../Store";
import {
  deleteInstallmentPlan,
  fetchInstallments,
  type InstallmentFilterStatus,
  type InstallmentPlanItem,
} from "../../Store/reducers/installments";
import {
  fetchBalanceSummary,
  fetchSaldoTotal,
  fetchTransactionsPeriod,
} from "../../Store/reducers/transactions";
import { fetchCards } from "../../Store/reducers/cards";
import { usePrivacy } from "../../contexts/Privacy/usePrivacy";
import { useToast } from "../../contexts/Toast/useToast";
import Modal from "../ModalContainer";
import Button from "../Button";
import { DeleteSection } from "../Delete/styles";
import SkeletonCustom from "../SkeletonCustom";
import * as S from "./Phase0Styles";

const planStatusBadge = (status: number) => {
  if (status === 1) return { label: "Finalizado", variant: "active" as const };
  if (status === 2) return { label: "Cancelado", variant: "cancelled" as const };
  return { label: "Ativo", variant: "paused" as const };
};

const InstallmentsTab = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { formatMoney } = usePrivacy();
  const { showSuccess, showError } = useToast();
  const { items, status, error, deletingId } = useSelector(
    (state: RootReducer) => state.installments,
  );
  const { startDate, endDate } = useSelector(
    (state: RootReducer) => state.transactions.periodoSelecionado,
  );
  const [planToDelete, setPlanToDelete] = useState<InstallmentPlanItem | null>(
    null,
  );
  const [filterStatus, setFilterStatus] = useState<InstallmentFilterStatus>("active");
  const [filterCompetence, setFilterCompetence] = useState("");

  useEffect(() => {
    dispatch(
      fetchInstallments({
        status: filterCompetence ? undefined : filterStatus,
        competence: filterCompetence || undefined,
      }),
    );
  }, [dispatch, filterStatus, filterCompetence]);

  const isFailed = status === "failed" || Boolean(error);

  const handleConfirmDelete = async () => {
    if (!planToDelete) return;
    const res = await dispatch(deleteInstallmentPlan(planToDelete.id));
    if (deleteInstallmentPlan.fulfilled.match(res)) {
      void dispatch(fetchSaldoTotal());
      void dispatch(fetchBalanceSummary());
      void dispatch(fetchCards());
      if (startDate && endDate) {
        void dispatch(fetchTransactionsPeriod({ startDate, endDate, silent: true }));
      }
      showSuccess("Parcelamento excluído com sucesso.");
      setPlanToDelete(null);
    } else {
      showError(res.payload ?? "Não foi possível excluir o parcelamento.");
    }
  };

  const renderActions = (plan: InstallmentPlanItem) => {
    const busy = deletingId === plan.id;
    return (
      <S.GhostIconButton
        type="button"
        $danger
        disabled={busy}
        aria-label={`Excluir parcelamento ${plan.originalDescription}`}
        title="Excluir parcelamento"
        onClick={() => setPlanToDelete(plan)}
      >
        <FontAwesomeIcon icon={faTrashCan} aria-hidden="true" />
      </S.GhostIconButton>
    );
  };

  return (
    <S.PanelSurface aria-label="Gerenciamento de parcelamentos">
      <S.PanelHeader>
        <S.PanelTitle>Parcelamentos</S.PanelTitle>

        <S.FilterToolbar>
          <S.CompactSelect
            aria-label="Filtrar status dos parcelamentos"
            value={filterStatus}
            disabled={Boolean(filterCompetence)}
            onChange={(e) => setFilterStatus(e.target.value as InstallmentFilterStatus)}
          >
            <option value="active">Ativos</option>
            <option value="completed">Finalizados</option>
            <option value="all">Todos</option>
          </S.CompactSelect>

          <S.CompactMonthInput
            aria-label="Filtrar parcelamentos por mês"
            type="month"
            value={filterCompetence}
            onChange={(e) => setFilterCompetence(e.target.value)}
          />

          {filterCompetence && (
            <S.GhostIconButton
              type="button"
              aria-label="Limpar filtro de mês"
              title="Limpar filtro de mês"
              onClick={() => setFilterCompetence("")}
            >
              <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
            </S.GhostIconButton>
          )}
        </S.FilterToolbar>
      </S.PanelHeader>

      {isFailed ? (
        <S.ErrorStateBox role="alert">
          <FontAwesomeIcon icon={faCircleExclamation} size="lg" aria-hidden="true" />
          <strong>{error ?? "Não foi possível carregar os parcelamentos."}</strong>
          <S.SecondaryActionButton
            type="button"
            onClick={() =>
              dispatch(
                fetchInstallments({
                  status: filterCompetence ? undefined : filterStatus,
                  competence: filterCompetence || undefined,
                }),
              )
            }
          >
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
                  <th>Status</th>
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
                      <SkeletonCustom altura="22px" largura="72px" borderRadius="999px" />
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
          <span>
            {filterCompetence
              ? `Nenhum parcelamento encontrado em ${filterCompetence}.`
              : filterStatus === "active"
                ? "Nenhum parcelamento ativo no momento."
                : "Nenhum plano de parcelamento encontrado."}
          </span>
          {(filterStatus !== "all" || filterCompetence) && (
            <S.SecondaryActionButton
              type="button"
              onClick={() => {
                setFilterCompetence("");
                setFilterStatus("all");
              }}
            >
              Ver todos os parcelamentos
            </S.SecondaryActionButton>
          )}
        </S.StateBox>
      ) : (
        <>
          <S.DesktopTableWrapper>
            <S.DataTable>
              <thead>
                <tr>
                  <th>Descrição</th>
                  <th>Categoria</th>
                  <th>Status</th>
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
                  const badge = planStatusBadge(plan.status);
                  return (
                    <tr key={plan.id}>
                      <td>
                        <S.ItemTitle>{plan.originalDescription}</S.ItemTitle>
                      </td>
                      <td>
                        <S.ItemSub>{plan.categoryName ?? "Sem categoria"}</S.ItemSub>
                      </td>
                      <td>
                        <S.StatusBadge $variant={badge.variant}>{badge.label}</S.StatusBadge>
                      </td>
                      <td>
                        <S.ProgressCell>
                          <S.ItemSub>
                            {plan.settledInstallments}/{plan.totalInstallments} pagas
                            {plan.competenceInstallmentNumber
                              ? ` • Parcela ${plan.competenceInstallmentNumber} no mês`
                              : ""}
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
              const badge = planStatusBadge(plan.status);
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
                      {plan.competenceInstallmentNumber
                        ? ` • Parcela ${plan.competenceInstallmentNumber} no mês`
                        : ""}
                    </S.ItemSub>
                    <S.ProgressTrack>
                      <S.ProgressFill $percent={percent} />
                    </S.ProgressTrack>
                  </S.ProgressCell>

                  <S.MobileCardFooter>
                    <S.StatusBadge $variant={badge.variant}>{badge.label}</S.StatusBadge>
                    {renderActions(plan)}
                  </S.MobileCardFooter>
                </S.MobileCard>
              );
            })}
          </S.MobileCardList>
        </>
      )}

      <Modal
        isOpen={planToDelete !== null}
        onClose={() => {
          if (deletingId !== planToDelete?.id) setPlanToDelete(null);
        }}
        title="Excluir parcelamento"
        maxWidth="420px"
      >
        <DeleteSection>
          {planToDelete && (
            <>
              <p className="title-delete">Deseja excluir o parcelamento:</p>
              <p className="desp-name">{planToDelete.originalDescription}?</p>
              <div className="button-container">
                <Button
                  type="button"
                  variant="secondary"
                  padding="small"
                  disabled={deletingId === planToDelete.id}
                  onClick={() => setPlanToDelete(null)}
                >
                  Cancelar
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  padding="small"
                  disabled={deletingId === planToDelete.id}
                  onClick={() => void handleConfirmDelete()}
                >
                  {deletingId === planToDelete.id ? "Excluindo..." : "Excluir"}
                </Button>
              </div>
            </>
          )}
        </DeleteSection>
      </Modal>
    </S.PanelSurface>
  );
};

export default InstallmentsTab;
