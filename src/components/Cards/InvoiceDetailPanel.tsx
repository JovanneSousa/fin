import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheck,
  faChevronLeft,
  faChevronRight,
  faForward,
  faRotateLeft,
  faSpinner,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import type { AppDispatch, RootReducer } from "../../Store";
import {
  anticipateInvoiceInstallments,
  applyInvoiceRefund,
  carryOverInvoice,
  fetchCards,
  fetchCardTimeline,
  fetchInvoiceByCompetence,
  payInvoice,
  type CreditCardItem,
} from "../../Store/reducers/cards";
import {
  fetchBalanceSummary,
  fetchSaldoTotal,
  fetchTransactionsPeriod,
} from "../../Store/reducers/transactions";
import useWallets from "../../Hooks/useWallets";
import { usePrivacy } from "../../contexts/Privacy/usePrivacy";
import { useToast } from "../../contexts/Toast/useToast";
import { toLocalDateIgnoreTimezone } from "../../Utils";
import {
  formatarDataISO,
  formatCompetenceShort,
  toUtcNoonIso,
} from "../../Utils/Datas";
import Modal from "../ModalContainer";
import SkeletonCustom from "../SkeletonCustom";
import * as Shared from "../Transacoes/Phase0Styles";
import InvoicePaymentsSection from "./InvoicePaymentsSection";
import * as C from "./styles";

const invoiceStatusLabel = (status: number) => {
  switch (status) {
    case 0:
      return { label: "Aberta", variant: "active" as const };
    case 1:
      return { label: "Fechada", variant: "paused" as const };
    case 2:
      return { label: "Paga", variant: "active" as const };
    case 3:
      return { label: "Paga parcialmente", variant: "paused" as const };
    default:
      return { label: "Vencida", variant: "cancelled" as const };
  }
};

interface InvoiceDetailPanelProps {
  activeCard: CreditCardItem;
}

const InvoiceDetailPanel = ({ activeCard }: InvoiceDetailPanelProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const { formatMoney, hideValues } = usePrivacy();
  const { showSuccess, showError } = useToast();
  const {
    selectedInvoice,
    invoiceLoading,
    invoiceError,
    timeline,
    actionLoading,
    actionError,
  } = useSelector((state: RootReducer) => state.cards);
  const despesaCategories = useSelector(
    (state: RootReducer) => state.categories.items.despesa,
  );
  const { startDate, endDate } = useSelector(
    (state: RootReducer) => state.transactions.periodoSelecionado,
  );
  const { wallets, defaultWalletId, refreshWallets } = useWallets();

  const [showPayModal, setShowPayModal] = useState(false);
  const [payAmount, setPayAmount] = useState("");
  const [payDate, setPayDate] = useState(() => formatarDataISO(new Date()));
  const [payWalletId, setPayWalletId] = useState("");
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const effectivePayWalletId =
    payWalletId || activeCard.defaultWalletId || defaultWalletId;
  const [showRefundForm, setShowRefundForm] = useState(false);
  const [refundDesc, setRefundDesc] = useState("");
  const [refundAmount, setRefundAmount] = useState("");
  const [refundCategoryId, setRefundCategoryId] = useState("");
  const [selectedAnticipateIds, setSelectedAnticipateIds] = useState<string[]>(
    [],
  );
  const [anticipateDiscount, setAnticipateDiscount] = useState("");

  const syncScrollIndicators = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    syncScrollIndicators();
    const el = trackRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(syncScrollIndicators);
    observer.observe(el);
    return () => observer.disconnect();
  }, [timeline, syncScrollIndicators]);

  const scrollTimeline = (delta: number) => {
    const el = trackRef.current;
    if (!el) return;
    if (typeof el.scrollBy === "function") {
      el.scrollBy({ left: delta, behavior: "smooth" });
    } else {
      el.scrollLeft += delta;
    }
  };

  const openCurrentInvoiceId = activeCard.currentInvoiceId ?? null;
  const isViewingFutureInvoice =
    Boolean(selectedInvoice?.id) &&
    Boolean(openCurrentInvoiceId) &&
    selectedInvoice?.id !== openCurrentInvoiceId &&
    selectedInvoice?.status === 0 &&
    Boolean(activeCard.currentInvoiceCompetence) &&
    (selectedInvoice?.competence ?? "") >
      (activeCard.currentInvoiceCompetence ?? "");

  const refreshAfterPaymentChange = () => {
    dispatch(fetchCards());
    void refreshWallets();
    dispatch(fetchSaldoTotal());
    dispatch(fetchBalanceSummary());
    if (startDate && endDate) {
      dispatch(fetchTransactionsPeriod({ startDate, endDate, silent: true }));
    }
    dispatch(fetchCardTimeline(activeCard.id));
  };

  const handlePay = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedInvoice?.id) return;
    const parsed =
      Number(payAmount.replace(",", ".")) || selectedInvoice.remainingBalance;
    if (parsed <= 0) return;

    const result = await dispatch(
      payInvoice({
        invoiceId: selectedInvoice.id,
        amount: parsed,
        walletId: effectivePayWalletId || undefined,
        paymentDate: toUtcNoonIso(payDate),
      }),
    );
    if (payInvoice.fulfilled.match(result)) {
      setPayAmount("");
      setPayDate(formatarDataISO(new Date()));
      setShowPayModal(false);
      showSuccess("Pagamento da fatura registrado com sucesso.");
      refreshAfterPaymentChange();
    } else if (payInvoice.rejected.match(result)) {
      showError(result.payload ?? "Erro ao registrar pagamento da fatura.");
    }
  };

  const handleCarryOver = async () => {
    if (!selectedInvoice?.id) return;
    const res = await dispatch(carryOverInvoice(selectedInvoice.id));
    if (carryOverInvoice.fulfilled.match(res)) {
      showSuccess("Saldo remanescente transportado para a próxima fatura.");
      dispatch(fetchCards());
      dispatch(fetchCardTimeline(activeCard.id));
    } else if (carryOverInvoice.rejected.match(res)) {
      showError(res.payload ?? "Erro ao transportar saldo da fatura.");
    }
  };

  const handleInvoiceRefund = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedInvoice?.id) return;
    const parsed = Number(refundAmount.replace(",", "."));
    if (!refundDesc.trim() || !parsed || parsed <= 0 || !refundCategoryId)
      return;

    const res = await dispatch(
      applyInvoiceRefund({
        invoiceId: selectedInvoice.id,
        description: refundDesc.trim(),
        amount: parsed,
        categoryId: refundCategoryId,
      }),
    );
    if (applyInvoiceRefund.fulfilled.match(res)) {
      setRefundDesc("");
      setRefundAmount("");
      setShowRefundForm(false);
      showSuccess("Estorno lançado na fatura.");
      dispatch(fetchCards());
      dispatch(fetchCardTimeline(activeCard.id));
    } else if (applyInvoiceRefund.rejected.match(res)) {
      showError(res.payload ?? "Erro ao lançar estorno na fatura.");
    }
  };

  const toggleAnticipateItem = (txId: string) => {
    setSelectedAnticipateIds((prev) =>
      prev.includes(txId) ? prev.filter((id) => id !== txId) : [...prev, txId],
    );
  };

  const handleAnticipate = async () => {
    if (!openCurrentInvoiceId || selectedAnticipateIds.length === 0) return;
    const discount = Number(anticipateDiscount.replace(",", ".")) || 0;
    const res = await dispatch(
      anticipateInvoiceInstallments({
        invoiceId: openCurrentInvoiceId,
        transactionIds: selectedAnticipateIds,
        discountAmount: discount > 0 ? discount : 0,
      }),
    );
    if (anticipateInvoiceInstallments.fulfilled.match(res)) {
      setSelectedAnticipateIds([]);
      setAnticipateDiscount("");
      showSuccess("Parcelas antecipadas para a fatura atual.");
      dispatch(fetchCards());
      dispatch(fetchCardTimeline(activeCard.id));
    } else if (anticipateInvoiceInstallments.rejected.match(res)) {
      showError(res.payload ?? "Erro ao antecipar parcelas.");
    }
  };

  return (
    <Shared.PanelSurface aria-label="Detalhes da fatura">
      <Shared.PanelHeader>
        <Shared.PanelTitle>
          Fatura — {activeCard.nickname || activeCard.name}{" "}
          {selectedInvoice
            ? `(${formatCompetenceShort(selectedInvoice.competence)})`
            : ""}
        </Shared.PanelTitle>
        {selectedInvoice && (
          <Shared.StatusBadge
            $variant={invoiceStatusLabel(selectedInvoice.status).variant}
          >
            {invoiceStatusLabel(selectedInvoice.status).label}
          </Shared.StatusBadge>
        )}
      </Shared.PanelHeader>

      {timeline.length > 0 && (
        <C.InvoiceTabsNav aria-label="Linha do tempo de faturas">
          {(canScrollLeft || canScrollRight) && (
            <Shared.GhostIconButton
              type="button"
              aria-label="Competências anteriores"
              disabled={!canScrollLeft}
              onClick={() => scrollTimeline(-240)}
            >
              <FontAwesomeIcon icon={faChevronLeft} aria-hidden="true" />
            </Shared.GhostIconButton>
          )}
          <C.InvoiceTabsViewport
            $canScrollLeft={canScrollLeft}
            $canScrollRight={canScrollRight}
          >
            <C.InvoiceTabsTrack
              ref={trackRef}
              role="tablist"
              aria-label="Meses da fatura"
              onScroll={syncScrollIndicators}
            >
              {timeline.map((item) => {
                const isActive = selectedInvoice?.competence === item.competence;
                return (
                  <C.InvoiceMonthTab
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    $active={isActive}
                    onClick={() =>
                      dispatch(
                        fetchInvoiceByCompetence({
                          cardId: activeCard.id,
                          competence: item.competence,
                        }),
                      )
                    }
                  >
                    <span>{formatCompetenceShort(item.competence)}</span>
                    <span className="tab-amount">
                      {formatMoney(item.remainingBalance)}
                    </span>
                  </C.InvoiceMonthTab>
                );
              })}
            </C.InvoiceTabsTrack>
          </C.InvoiceTabsViewport>
          {(canScrollLeft || canScrollRight) && (
            <Shared.GhostIconButton
              type="button"
              aria-label="Próximas competências"
              disabled={!canScrollRight}
              onClick={() => scrollTimeline(240)}
            >
              <FontAwesomeIcon icon={faChevronRight} aria-hidden="true" />
            </Shared.GhostIconButton>
          )}
        </C.InvoiceTabsNav>
      )}

      {invoiceLoading ? (
        <Shared.StateBox aria-busy="true">
          <SkeletonCustom altura="18px" largura="240px" borderRadius="6px" />
          <SkeletonCustom altura="18px" largura="320px" borderRadius="6px" />
        </Shared.StateBox>
      ) : selectedInvoice ? (
        <>
          <C.InvoiceSummaryBar>
            <C.InvoiceMetricsRow>
              <C.MetricBlock>
                <C.MetricLabel>Total da fatura</C.MetricLabel>
                <C.MetricValue>
                  {formatMoney(selectedInvoice.netDueAmount)}
                </C.MetricValue>
              </C.MetricBlock>
              <C.MetricBlock>
                <C.MetricLabel>Já pago</C.MetricLabel>
                <C.MetricValue $tone="income">
                  {formatMoney(selectedInvoice.paidAmount)}
                </C.MetricValue>
              </C.MetricBlock>
              <C.MetricBlock>
                <C.MetricLabel>Saldo restante</C.MetricLabel>
                <C.MetricValue $tone="expense">
                  {formatMoney(selectedInvoice.remainingBalance)}
                </C.MetricValue>
              </C.MetricBlock>
              <C.MetricBlock>
                <C.MetricLabel>Fechamento / Vencimento</C.MetricLabel>
                <C.MetricValue>
                  {toLocalDateIgnoreTimezone(selectedInvoice.closingDate)} •{" "}
                  {toLocalDateIgnoreTimezone(selectedInvoice.dueDate)}
                </C.MetricValue>
              </C.MetricBlock>
            </C.InvoiceMetricsRow>

            {selectedInvoice.id && selectedInvoice.remainingBalance > 0 && (
              <C.InvoiceInlineActions>
                <Shared.PrimaryActionButton
                  type="button"
                  disabled={actionLoading}
                  onClick={() => setShowPayModal(true)}
                >
                  <FontAwesomeIcon icon={faCheck} aria-hidden="true" />
                  Pagar fatura
                </Shared.PrimaryActionButton>

                {selectedInvoice.status === 3 && (
                  <Shared.SecondaryActionButton
                    type="button"
                    disabled={actionLoading}
                    onClick={() => void handleCarryOver()}
                  >
                    <FontAwesomeIcon
                      icon={actionLoading ? faSpinner : faForward}
                      spin={actionLoading}
                      aria-hidden="true"
                    />
                    Transportar saldo
                  </Shared.SecondaryActionButton>
                )}

                {selectedInvoice.status !== 2 && (
                  <Shared.SecondaryActionButton
                    type="button"
                    disabled={actionLoading}
                    onClick={() => setShowRefundForm((prev) => !prev)}
                  >
                    <FontAwesomeIcon icon={faRotateLeft} aria-hidden="true" />
                    Lançar estorno
                  </Shared.SecondaryActionButton>
                )}
              </C.InvoiceInlineActions>
            )}
          </C.InvoiceSummaryBar>

          {(actionError || invoiceError) && (
            <Shared.StateBox role="alert">
              {actionError || invoiceError}
            </Shared.StateBox>
          )}

          <Modal
            isOpen={showPayModal}
            onClose={() => !actionLoading && setShowPayModal(false)}
            title={`Pagar fatura (${formatCompetenceShort(selectedInvoice.competence)})`}
            maxWidth="460px"
          >
            <C.PayModalForm onSubmit={handlePay}>
              <Shared.FieldGroup>
                <Shared.FieldLabel htmlFor="invoice-pay-amount">
                  Valor do pagamento (total ou parcial)
                </Shared.FieldLabel>
                <Shared.TextInput
                  id="invoice-pay-amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  max={selectedInvoice.remainingBalance}
                  placeholder={
                    hideValues
                      ? "••••"
                      : String(selectedInvoice.remainingBalance)
                  }
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                />
              </Shared.FieldGroup>

              <Shared.FieldGroup>
                <Shared.FieldLabel htmlFor="invoice-pay-date">
                  Data do pagamento
                </Shared.FieldLabel>
                <Shared.TextInput
                  id="invoice-pay-date"
                  type="date"
                  value={payDate}
                  onChange={(e) => setPayDate(e.target.value)}
                  required
                />
              </Shared.FieldGroup>

              {wallets.length > 0 && (
                <Shared.FieldGroup>
                  <Shared.FieldLabel htmlFor="invoice-pay-wallet">
                    Carteira
                  </Shared.FieldLabel>
                  <Shared.SelectInput
                    id="invoice-pay-wallet"
                    value={effectivePayWalletId}
                    onChange={(e) => setPayWalletId(e.target.value)}
                  >
                    {wallets.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.nickname || w.name}
                      </option>
                    ))}
                  </Shared.SelectInput>
                </Shared.FieldGroup>
              )}

              <div className="modal-actions">
                <Shared.SecondaryActionButton
                  type="button"
                  disabled={actionLoading}
                  onClick={() => setShowPayModal(false)}
                >
                  Cancelar
                </Shared.SecondaryActionButton>
                <Shared.PrimaryActionButton
                  type="submit"
                  disabled={actionLoading}
                >
                  <FontAwesomeIcon
                    icon={actionLoading ? faSpinner : faCheck}
                    spin={actionLoading}
                    aria-hidden="true"
                  />
                  {actionLoading ? "Pagando..." : "Confirmar pagamento"}
                </Shared.PrimaryActionButton>
              </div>
            </C.PayModalForm>
          </Modal>

          {selectedInvoice.id && (
            <InvoicePaymentsSection
              key={selectedInvoice.id}
              invoiceId={selectedInvoice.id}
              remainingBalance={selectedInvoice.remainingBalance}
              payments={selectedInvoice.payments}
              actionLoading={actionLoading}
              onPaymentChanged={refreshAfterPaymentChange}
            />
          )}

          {showRefundForm && selectedInvoice.id && (
            <Shared.FormPanel onSubmit={handleInvoiceRefund}>
              <Shared.FormHeader>
                <Shared.FormHeading>
                  Estorno / Crédito na fatura
                </Shared.FormHeading>
                <Shared.GhostIconButton
                  type="button"
                  aria-label="Fechar estorno"
                  onClick={() => setShowRefundForm(false)}
                >
                  <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
                </Shared.GhostIconButton>
              </Shared.FormHeader>
              <Shared.FormFieldsGrid>
                <Shared.FieldGroup>
                  <Shared.FieldLabel htmlFor="inv-refund-desc">
                    Descrição
                  </Shared.FieldLabel>
                  <Shared.TextInput
                    id="inv-refund-desc"
                    type="text"
                    placeholder="Ex.: Estorno compra loja"
                    value={refundDesc}
                    onChange={(e) => setRefundDesc(e.target.value)}
                    required
                  />
                </Shared.FieldGroup>
                <Shared.FieldGroup>
                  <Shared.FieldLabel htmlFor="inv-refund-amount">
                    Valor (R$)
                  </Shared.FieldLabel>
                  <Shared.TextInput
                    id="inv-refund-amount"
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={refundAmount}
                    onChange={(e) => setRefundAmount(e.target.value)}
                    required
                  />
                </Shared.FieldGroup>
                <Shared.FieldGroup>
                  <Shared.FieldLabel htmlFor="inv-refund-cat">
                    Categoria
                  </Shared.FieldLabel>
                  <Shared.SelectInput
                    id="inv-refund-cat"
                    value={refundCategoryId}
                    onChange={(e) => setRefundCategoryId(e.target.value)}
                    required
                  >
                    <option value="">Selecione</option>
                    {despesaCategories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </Shared.SelectInput>
                </Shared.FieldGroup>
              </Shared.FormFieldsGrid>
              <Shared.FormFooter>
                <Shared.PrimaryActionButton
                  type="submit"
                  disabled={actionLoading}
                >
                  {actionLoading ? (
                    <>
                      <FontAwesomeIcon icon={faSpinner} spin aria-hidden="true" />
                      Confirmando...
                    </>
                  ) : (
                    "Confirmar estorno"
                  )}
                </Shared.PrimaryActionButton>
              </Shared.FormFooter>
            </Shared.FormPanel>
          )}

          {isViewingFutureInvoice && selectedInvoice.items.length > 0 && (
            <C.PayBar
              onSubmit={(e) => {
                e.preventDefault();
                void handleAnticipate();
              }}
            >
              <Shared.FieldGroup>
                <Shared.FieldLabel htmlFor="anticipate-discount">
                  Desconto opcional na antecipação (R$)
                </Shared.FieldLabel>
                <Shared.TextInput
                  id="anticipate-discount"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0,00"
                  value={anticipateDiscount}
                  onChange={(e) => setAnticipateDiscount(e.target.value)}
                />
              </Shared.FieldGroup>
              <Shared.PrimaryActionButton
                type="submit"
                disabled={actionLoading || selectedAnticipateIds.length === 0}
              >
                <FontAwesomeIcon
                  icon={actionLoading ? faSpinner : faForward}
                  spin={actionLoading}
                  aria-hidden="true"
                />
                Antecipar ({selectedAnticipateIds.length}) para fatura atual
              </Shared.PrimaryActionButton>
            </C.PayBar>
          )}

          {selectedInvoice.items.length === 0 ? (
            <Shared.StateBox>Nenhum lançamento nesta fatura.</Shared.StateBox>
          ) : (
            <Shared.DesktopTableWrapper>
              <Shared.DataTable>
                <thead>
                  <tr>
                    {isViewingFutureInvoice && <th>Antecipar</th>}
                    <th>Descrição</th>
                    <th>Categoria</th>
                    <th>Parcela</th>
                    <th className="col-right">Valor</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedInvoice.items.map((item) => (
                    <tr key={item.id}>
                      {isViewingFutureInvoice && (
                        <td>
                          <input
                            type="checkbox"
                            aria-label={`Selecionar ${item.title} para antecipação`}
                            checked={selectedAnticipateIds.includes(item.id)}
                            onChange={() => toggleAnticipateItem(item.id)}
                          />
                        </td>
                      )}
                      <td>
                        <Shared.ItemTitle>{item.title}</Shared.ItemTitle>
                      </td>
                      <td>
                        <Shared.ItemSub>
                          {item.categoryName ?? "Sem categoria"}
                        </Shared.ItemSub>
                      </td>
                      <td>
                        <Shared.ItemSub>
                          {item.installmentCurrent && item.installmentsTotal
                            ? `${item.installmentCurrent}/${item.installmentsTotal}`
                            : "À vista"}
                        </Shared.ItemSub>
                      </td>
                      <td className="col-right">
                        <Shared.MoneyValue
                          $tone={item.nature === 5 ? "income" : "expense"}
                        >
                          {formatMoney(item.amount)}
                        </Shared.MoneyValue>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Shared.DataTable>
            </Shared.DesktopTableWrapper>
          )}
        </>
      ) : null}
    </Shared.PanelSurface>
  );
};

export default InvoiceDetailPanel;
