import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheck,
  faChevronLeft,
  faChevronRight,
  faCircleExclamation,
  faForward,
  faRotateLeft,
  faSpinner,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import type { AppDispatch, RootReducer } from "../../Store";
import {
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
import Button from "../Button";
import { DeleteSection } from "../Delete/styles";
import LoadingLocker from "../Planning/LoadingLocker";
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
  const [payError, setPayError] = useState<string | null>(null);
  const [payAmountInvalid, setPayAmountInvalid] = useState(false);
  const [showCarryOverModal, setShowCarryOverModal] = useState(false);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const effectivePayWalletId =
    payWalletId || activeCard.defaultWalletId || defaultWalletId;
  const [showRefundForm, setShowRefundForm] = useState(false);
  const [refundDesc, setRefundDesc] = useState("");
  const [refundAmount, setRefundAmount] = useState("");
  const [refundCategoryId, setRefundCategoryId] = useState("");
  const [refundError, setRefundError] = useState<string | null>(null);
  const [refundSubmitted, setRefundSubmitted] = useState(false);

  const closePayModal = () => {
    if (actionLoading) return;
    setShowPayModal(false);
    setPayAmount("");
    setPayError(null);
    setPayAmountInvalid(false);
  };

  const closeRefundForm = () => {
    if (actionLoading) return;
    setShowRefundForm(false);
    setRefundDesc("");
    setRefundAmount("");
    setRefundCategoryId("");
    setRefundError(null);
    setRefundSubmitted(false);
  };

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
    setPayError(null);
    setPayAmountInvalid(false);

    const trimmed = payAmount.trim();
    const parsed =
      trimmed === ""
        ? selectedInvoice.remainingBalance
        : Number(trimmed.replace(",", "."));

    if (!Number.isFinite(parsed) || parsed <= 0) {
      setPayAmountInvalid(true);
      setPayError("Informe um valor de pagamento maior que zero.");
      return;
    }

    if (parsed > selectedInvoice.remainingBalance) {
      setPayAmountInvalid(true);
      setPayError(
        `O valor não pode exceder o saldo restante (${formatMoney(selectedInvoice.remainingBalance)}).`,
      );
      return;
    }

    if (!payDate) {
      setPayError("Informe a data do pagamento.");
      return;
    }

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
      setPayError(null);
      setPayAmountInvalid(false);
      setShowPayModal(false);
      showSuccess("Pagamento da fatura registrado com sucesso.");
      refreshAfterPaymentChange();
    } else if (payInvoice.rejected.match(result)) {
      const msg = result.payload ?? "Erro ao registrar pagamento da fatura.";
      setPayError(msg);
      showError(msg);
    }
  };

  const handleCarryOver = async () => {
    if (!selectedInvoice?.id) return;
    const res = await dispatch(carryOverInvoice(selectedInvoice.id));
    if (carryOverInvoice.fulfilled.match(res)) {
      setShowCarryOverModal(false);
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
    setRefundError(null);
    const parsed = Number(refundAmount.replace(",", "."));
    if (!refundDesc.trim() || !Number.isFinite(parsed) || parsed <= 0 || !refundCategoryId) {
      setRefundSubmitted(true);
      setRefundError("Preencha descrição, valor maior que zero e categoria.");
      return;
    }

    setRefundSubmitted(false);
    const res = await dispatch(
      applyInvoiceRefund({
        invoiceId: selectedInvoice.id,
        description: refundDesc.trim(),
        amount: parsed,
        categoryId: refundCategoryId,
      }),
    );
    if (applyInvoiceRefund.fulfilled.match(res)) {
      closeRefundForm();
      showSuccess("Estorno lançado na fatura.");
      dispatch(fetchCards());
      dispatch(fetchCardTimeline(activeCard.id));
    } else if (applyInvoiceRefund.rejected.match(res)) {
      const msg = res.payload ?? "Erro ao lançar estorno na fatura.";
      setRefundError(msg);
      showError(msg);
    }
  };

  return (
    <Shared.PanelSurface aria-label="Detalhes da fatura">
      <Shared.PanelHeader>
        <Shared.PanelTitle>
          Fatura — {activeCard.nickname || activeCard.name}
        </Shared.PanelTitle>
        {selectedInvoice && (
          <C.InvoiceHeaderMeta>
            <span className="dates-meta">
              Fecha {toLocalDateIgnoreTimezone(selectedInvoice.closingDate)} ·
              Vence {toLocalDateIgnoreTimezone(selectedInvoice.dueDate)}
            </span>
            <Shared.StatusBadge
              $variant={invoiceStatusLabel(selectedInvoice.status).variant}
            >
              {invoiceStatusLabel(selectedInvoice.status).label}
            </Shared.StatusBadge>
          </C.InvoiceHeaderMeta>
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
              <C.InvoiceHeroMetric>
                <span className="hero-label">
                  {selectedInvoice.paidAmount > 0 &&
                  selectedInvoice.remainingBalance > 0
                    ? "Saldo restante"
                    : "Total da fatura"}
                </span>
                <span
                  className={`hero-value ${selectedInvoice.status === 2 ? "is-paid" : ""}`}
                >
                  {formatMoney(
                    selectedInvoice.paidAmount > 0 &&
                      selectedInvoice.remainingBalance > 0
                      ? selectedInvoice.remainingBalance
                      : selectedInvoice.netDueAmount,
                  )}
                </span>
              </C.InvoiceHeroMetric>

              {selectedInvoice.paidAmount > 0 && (
                <>
                  <C.InvoiceMetricDivider aria-hidden="true" />
                  <C.MetricBlock>
                    <C.MetricLabel>Total</C.MetricLabel>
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
                </>
              )}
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
                    onClick={() => setShowCarryOverModal(true)}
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
                    onClick={() => {
                      if (showRefundForm) {
                        closeRefundForm();
                      } else {
                        setShowRefundForm(true);
                      }
                    }}
                  >
                    <FontAwesomeIcon icon={faRotateLeft} aria-hidden="true" />
                    Estorno
                  </Shared.SecondaryActionButton>
                )}
              </C.InvoiceInlineActions>
            )}
          </C.InvoiceSummaryBar>

          {(actionError || invoiceError) && (
            <Shared.FormErrorBanner role="alert">
              <FontAwesomeIcon icon={faCircleExclamation} aria-hidden="true" />
              <span>{actionError || invoiceError}</span>
            </Shared.FormErrorBanner>
          )}

          <Modal
            isOpen={showPayModal}
            onClose={closePayModal}
            title={`Pagar fatura (${formatCompetenceShort(selectedInvoice.competence)})`}
            maxWidth="460px"
          >
            <C.PayModalForm onSubmit={handlePay} noValidate aria-busy={actionLoading}>
              <LoadingLocker visible={actionLoading} label="Registrando pagamento..." />

              <Shared.FieldGroup>
                <Shared.FieldLabel htmlFor="invoice-pay-amount">
                  Valor do pagamento (total ou parcial)
                </Shared.FieldLabel>
                <Shared.TextInput
                  id="invoice-pay-amount"
                  type="text"
                  inputMode="decimal"
                  className="tabular-nums"
                  aria-invalid={payAmountInvalid}
                  disabled={actionLoading}
                  placeholder={
                    hideValues
                      ? "••••"
                      : String(selectedInvoice.remainingBalance)
                  }
                  value={payAmount}
                  onChange={(e) => {
                    setPayAmount(e.target.value);
                    if (payAmountInvalid) setPayAmountInvalid(false);
                  }}
                />
              </Shared.FieldGroup>

              <Shared.FieldGroup>
                <Shared.FieldLabel htmlFor="invoice-pay-date">
                  Data do pagamento
                </Shared.FieldLabel>
                <Shared.TextInput
                  id="invoice-pay-date"
                  type="date"
                  disabled={actionLoading}
                  value={payDate}
                  onChange={(e) => setPayDate(e.target.value)}
                />
              </Shared.FieldGroup>

              {wallets.length > 0 && (
                <Shared.FieldGroup>
                  <Shared.FieldLabel htmlFor="invoice-pay-wallet">
                    Carteira
                  </Shared.FieldLabel>
                  <Shared.SelectInput
                    id="invoice-pay-wallet"
                    disabled={actionLoading}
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

              {payError && (
                <Shared.FormErrorBanner role="alert">
                  <FontAwesomeIcon icon={faCircleExclamation} aria-hidden="true" />
                  <span>{payError}</span>
                </Shared.FormErrorBanner>
              )}

              <div className="modal-actions">
                <Shared.SecondaryActionButton
                  type="button"
                  disabled={actionLoading}
                  onClick={closePayModal}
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

          <Modal
            isOpen={showCarryOverModal}
            onClose={() => !actionLoading && setShowCarryOverModal(false)}
            title="Transportar saldo da fatura"
            maxWidth="440px"
          >
            <DeleteSection>
              <p className="title-delete">
                Deseja transportar o saldo remanescente de{" "}
                <strong>{formatMoney(selectedInvoice.remainingBalance)}</strong>{" "}
                para a próxima fatura?
              </p>
              <div className="button-container">
                <Button
                  type="button"
                  variant="secondary"
                  padding="small"
                  disabled={actionLoading}
                  onClick={() => setShowCarryOverModal(false)}
                >
                  Cancelar
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  padding="small"
                  disabled={actionLoading}
                  onClick={() => void handleCarryOver()}
                >
                  {actionLoading ? "Transportando..." : "Confirmar transporte"}
                </Button>
              </div>
            </DeleteSection>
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
            <Shared.FormPanel onSubmit={handleInvoiceRefund} noValidate>
              <Shared.FormHeader>
                <Shared.FormHeading>
                  Estorno / Crédito na fatura
                </Shared.FormHeading>
                <Shared.GhostIconButton
                  type="button"
                  disabled={actionLoading}
                  aria-label="Fechar estorno"
                  onClick={closeRefundForm}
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
                    disabled={actionLoading}
                    aria-invalid={refundSubmitted && !refundDesc.trim()}
                    placeholder="Ex.: Estorno compra loja"
                    value={refundDesc}
                    onChange={(e) => setRefundDesc(e.target.value)}
                  />
                </Shared.FieldGroup>
                <Shared.FieldGroup>
                  <Shared.FieldLabel htmlFor="inv-refund-amount">
                    Valor (R$)
                  </Shared.FieldLabel>
                  <Shared.TextInput
                    id="inv-refund-amount"
                    type="text"
                    inputMode="decimal"
                    className="tabular-nums"
                    disabled={actionLoading}
                    aria-invalid={
                      refundSubmitted &&
                      (!Number.isFinite(Number(refundAmount.replace(",", "."))) ||
                        Number(refundAmount.replace(",", ".")) <= 0)
                    }
                    value={refundAmount}
                    onChange={(e) => setRefundAmount(e.target.value)}
                  />
                </Shared.FieldGroup>
                <Shared.FieldGroup>
                  <Shared.FieldLabel htmlFor="inv-refund-cat">
                    Categoria
                  </Shared.FieldLabel>
                  <Shared.SelectInput
                    id="inv-refund-cat"
                    disabled={actionLoading}
                    aria-invalid={refundSubmitted && !refundCategoryId}
                    value={refundCategoryId}
                    onChange={(e) => setRefundCategoryId(e.target.value)}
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
              {refundError && (
                <Shared.FormErrorBanner role="alert">
                  <FontAwesomeIcon icon={faCircleExclamation} aria-hidden="true" />
                  <span>{refundError}</span>
                </Shared.FormErrorBanner>
              )}
              <Shared.FormFooter>
                <Shared.SecondaryActionButton
                  type="button"
                  disabled={actionLoading}
                  onClick={closeRefundForm}
                >
                  Cancelar
                </Shared.SecondaryActionButton>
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

          {selectedInvoice.items.length === 0 ? (
            <Shared.StateBox>Nenhum lançamento nesta fatura.</Shared.StateBox>
          ) : (
            <>
              <C.InvoiceSectionLabel>
                Lançamentos ({selectedInvoice.items.length})
              </C.InvoiceSectionLabel>
              <C.InvoiceTableWrapper>
                <Shared.DataTable>
                  <thead>
                    <tr>
                      <th>Descrição</th>
                      <th>Categoria</th>
                      <th>Parcela</th>
                      <th className="col-right">Valor</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedInvoice.items.map((item) => (
                      <tr key={item.id}>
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
              </C.InvoiceTableWrapper>

              <C.InvoiceMobileList aria-label="Lançamentos da fatura">
                {selectedInvoice.items.map((item) => {
                  const parcela =
                    item.installmentCurrent && item.installmentsTotal
                      ? `${item.installmentCurrent}/${item.installmentsTotal}`
                      : "À vista";
                  return (
                    <C.InvoiceMobileRow key={item.id}>
                      <div className="item-left">
                        <span className="item-title">{item.title}</span>
                        <span className="item-sub">
                          {item.categoryName ?? "Sem categoria"} · {parcela}
                        </span>
                      </div>
                      <Shared.MoneyValue
                        $tone={item.nature === 5 ? "income" : "expense"}
                      >
                        {formatMoney(item.amount)}
                      </Shared.MoneyValue>
                    </C.InvoiceMobileRow>
                  );
                })}
              </C.InvoiceMobileList>
            </>
          )}
        </>
      ) : null}
    </Shared.PanelSurface>
  );
};

export default InvoiceDetailPanel;
