import { useEffect, useState, type FormEvent } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheck,
  faCircleExclamation,
  faCreditCard,
  faForward,
  faPlus,
  faRotateRight,
  faSpinner,
  faTrashCan,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import type { AppDispatch, RootReducer } from "../Store";
import {
  archiveCard,
  carryOverInvoice,
  clearCardCreateError,
  createCard,
  fetchCards,
  fetchCardTimeline,
  fetchInvoiceByCompetence,
  payInvoice,
  type CardBrand,
  type CreditCardItem,
} from "../Store/reducers/cards";
import { usePrivacy } from "../contexts/Privacy/usePrivacy";
import SkeletonCustom from "../components/SkeletonCustom";
import * as P from "../components/Transacoes/Phase0Styles";
import * as C from "../components/Cards/styles";

const brandLabels: Record<CardBrand, string> = {
  0: "Visa",
  1: "Mastercard",
  2: "Elo",
  3: "Amex",
  4: "Hipercard",
  5: "Outra",
};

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

const CardsPage = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { formatMoney } = usePrivacy();
  const {
    items,
    status,
    error,
    creating,
    createError,
    selectedInvoice,
    invoiceLoading,
    timeline,
    actionLoading,
  } = useSelector((state: RootReducer) => state.cards);

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [nickname, setNickname] = useState("");
  const [brand, setBrand] = useState<CardBrand>(1);
  const [lastFourDigits, setLastFourDigits] = useState("");
  const [creditLimit, setCreditLimit] = useState("");
  const [closingDay, setClosingDay] = useState("10");
  const [dueDay, setDueDay] = useState("17");

  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [payAmount, setPayAmount] = useState("");

  useEffect(() => {
    if (status === "idle") {
      dispatch(fetchCards());
    }
  }, [dispatch, status]);

  const activeCard: CreditCardItem | undefined =
    items.find((c) => c.id === selectedCardId) ?? items[0];

  const activeCardId = activeCard?.id;
  const activeCompetence = activeCard?.currentInvoiceCompetence;

  useEffect(() => {
    if (activeCardId && activeCompetence) {
      dispatch(fetchCardTimeline(activeCardId));
      dispatch(
        fetchInvoiceByCompetence({
          cardId: activeCardId,
          competence: activeCompetence,
        }),
      );
    }
  }, [dispatch, activeCardId, activeCompetence]);

  const isFailed = status === "failed" || Boolean(error);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    const numericLimit = Number(creditLimit.replace(",", "."));
    if (!name.trim() || !numericLimit || numericLimit <= 0) return;

    const result = await dispatch(
      createCard({
        name: name.trim(),
        nickname: nickname.trim() || undefined,
        brand,
        lastFourDigits: lastFourDigits.trim() || undefined,
        creditLimit: numericLimit,
        closingDay: Number(closingDay) || 10,
        dueDay: Number(dueDay) || 17,
      }),
    );

    if (createCard.fulfilled.match(result)) {
      setName("");
      setNickname("");
      setLastFourDigits("");
      setCreditLimit("");
      setShowForm(false);
      setSelectedCardId(result.payload.id);
    }
  };

  const handlePay = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedInvoice?.id) return;
    const parsed = Number(payAmount.replace(",", ".")) || selectedInvoice.remainingBalance;
    if (parsed <= 0) return;

    const result = await dispatch(
      payInvoice({ invoiceId: selectedInvoice.id, amount: parsed }),
    );
    if (payInvoice.fulfilled.match(result)) {
      setPayAmount("");
      dispatch(fetchCards());
      if (activeCard) dispatch(fetchCardTimeline(activeCard.id));
    }
  };

  return (
    <C.CardsContainer>
      <C.TopBar>
        <C.SectionTitle>Meus Cartões de Crédito</C.SectionTitle>
        {!showForm && !isFailed && (
          <P.PrimaryActionButton type="button" onClick={() => setShowForm(true)}>
            <FontAwesomeIcon icon={faPlus} aria-hidden="true" />
            Novo cartão
          </P.PrimaryActionButton>
        )}
      </C.TopBar>

      {showForm && !isFailed && (
        <P.PanelSurface>
          <P.FormPanel onSubmit={handleCreate}>
            <P.FormHeader>
              <P.FormHeading>Novo cartão de crédito</P.FormHeading>
              <P.GhostIconButton
                type="button"
                aria-label="Fechar formulário"
                title="Fechar formulário"
                onClick={() => {
                  dispatch(clearCardCreateError());
                  setShowForm(false);
                }}
              >
                <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
              </P.GhostIconButton>
            </P.FormHeader>

            <P.FormFieldsGrid>
              <P.FieldGroup>
                <P.FieldLabel htmlFor="card-name">Nome do cartão</P.FieldLabel>
                <P.TextInput
                  id="card-name"
                  type="text"
                  placeholder="Ex.: Nubank Ultravioleta"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </P.FieldGroup>

              <P.FieldGroup>
                <P.FieldLabel htmlFor="card-nick">Apelido (opcional)</P.FieldLabel>
                <P.TextInput
                  id="card-nick"
                  type="text"
                  placeholder="Ex.: Cartão Roxo"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                />
              </P.FieldGroup>

              <P.FieldGroup>
                <P.FieldLabel htmlFor="card-brand">Bandeira</P.FieldLabel>
                <P.SelectInput
                  id="card-brand"
                  value={brand}
                  onChange={(e) => setBrand(Number(e.target.value) as CardBrand)}
                >
                  <option value={1}>Mastercard</option>
                  <option value={0}>Visa</option>
                  <option value={2}>Elo</option>
                  <option value={3}>Amex</option>
                  <option value={4}>Hipercard</option>
                  <option value={5}>Outra</option>
                </P.SelectInput>
              </P.FieldGroup>

              <P.FieldGroup>
                <P.FieldLabel htmlFor="card-digits">Últimos 4 dígitos</P.FieldLabel>
                <P.TextInput
                  id="card-digits"
                  type="text"
                  maxLength={4}
                  placeholder="1234"
                  value={lastFourDigits}
                  onChange={(e) => setLastFourDigits(e.target.value.replace(/\D/g, ""))}
                />
              </P.FieldGroup>

              <P.FieldGroup>
                <P.FieldLabel htmlFor="card-limit">Limite total (R$)</P.FieldLabel>
                <P.TextInput
                  id="card-limit"
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="5000,00"
                  value={creditLimit}
                  onChange={(e) => setCreditLimit(e.target.value)}
                  required
                />
              </P.FieldGroup>

              <P.FieldGroup>
                <P.FieldLabel htmlFor="card-closing">Dia de fechamento</P.FieldLabel>
                <P.TextInput
                  id="card-closing"
                  type="number"
                  min={1}
                  max={31}
                  value={closingDay}
                  onChange={(e) => setClosingDay(e.target.value)}
                  required
                />
              </P.FieldGroup>

              <P.FieldGroup>
                <P.FieldLabel htmlFor="card-due">Dia de vencimento</P.FieldLabel>
                <P.TextInput
                  id="card-due"
                  type="number"
                  min={1}
                  max={31}
                  value={dueDay}
                  onChange={(e) => setDueDay(e.target.value)}
                  required
                />
              </P.FieldGroup>
            </P.FormFieldsGrid>

            <P.FormFooter>
              <P.SecondaryActionButton
                type="button"
                disabled={creating}
                onClick={() => {
                  dispatch(clearCardCreateError());
                  setShowForm(false);
                }}
              >
                Cancelar
              </P.SecondaryActionButton>
              <P.PrimaryActionButton type="submit" disabled={creating}>
                {creating && <FontAwesomeIcon icon={faSpinner} spin aria-hidden="true" />}
                {creating ? "Salvando..." : "Salvar cartão"}
              </P.PrimaryActionButton>
            </P.FormFooter>

            {createError && (
              <P.FormErrorBanner role="alert">
                <FontAwesomeIcon icon={faCircleExclamation} aria-hidden="true" />
                <span>{createError}</span>
              </P.FormErrorBanner>
            )}
          </P.FormPanel>
        </P.PanelSurface>
      )}

      {isFailed ? (
        <P.PanelSurface>
          <P.ErrorStateBox role="alert">
            <FontAwesomeIcon icon={faCircleExclamation} size="lg" aria-hidden="true" />
            <strong>{error ?? "Não foi possível carregar os cartões."}</strong>
            <P.SecondaryActionButton type="button" onClick={() => dispatch(fetchCards())}>
              <FontAwesomeIcon icon={faRotateRight} aria-hidden="true" />
              Tentar novamente
            </P.SecondaryActionButton>
          </P.ErrorStateBox>
        </P.PanelSurface>
      ) : status === "loading" && items.length === 0 ? (
        <C.CardsGrid aria-busy="true" aria-label="Carregando cartões">
          {[0, 1].map((idx) => (
            <C.CardBox key={idx}>
              <SkeletonCustom altura="20px" largura="160px" borderRadius="6px" />
              <SkeletonCustom altura="14px" largura="120px" borderRadius="6px" />
              <SkeletonCustom altura="8px" largura="100%" borderRadius="999px" />
              <SkeletonCustom altura="32px" largura="100%" borderRadius="8px" />
            </C.CardBox>
          ))}
        </C.CardsGrid>
      ) : items.length === 0 ? (
        !showForm && (
          <P.PanelSurface>
            <P.StateBox>
              <FontAwesomeIcon icon={faCreditCard} size="lg" aria-hidden="true" />
              <span>Nenhum cartão de crédito cadastrado.</span>
              <P.PrimaryActionButton type="button" onClick={() => setShowForm(true)}>
                <FontAwesomeIcon icon={faPlus} aria-hidden="true" />
                Novo cartão
              </P.PrimaryActionButton>
            </P.StateBox>
          </P.PanelSurface>
        )
      ) : (
        <>
          <C.CardsGrid>
            {items.map((card) => {
              const usagePercent =
                card.creditLimit > 0 ? (card.committedLimit / card.creditLimit) * 100 : 0;
              const isSelected = activeCard?.id === card.id;
              return (
                <C.CardBox key={card.id} $selected={isSelected}>
                  <C.CardHeader>
                    <div>
                      <C.CardName>{card.nickname || card.name}</C.CardName>
                      <C.CardSubtitle>
                        {brandLabels[card.brand]}
                        {card.lastFourDigits ? ` •••• ${card.lastFourDigits}` : ""} • Fecha dia{" "}
                        {card.closingDay} / Vence dia {card.dueDay}
                      </C.CardSubtitle>
                    </div>
                    <C.BestDayBadge title="Melhor dia de compra">
                      Melhor dia: {card.bestPurchaseDay}
                    </C.BestDayBadge>
                  </C.CardHeader>

                  <C.LimitBarTrack>
                    <C.LimitBarFill $percent={usagePercent} />
                  </C.LimitBarTrack>

                  <C.LimitMetrics>
                    <C.MetricBlock>
                      <C.MetricLabel>Disponível</C.MetricLabel>
                      <C.MetricValue $tone="income">
                        {formatMoney(card.availableLimit)}
                      </C.MetricValue>
                    </C.MetricBlock>
                    <C.MetricBlock>
                      <C.MetricLabel>Comprometido</C.MetricLabel>
                      <C.MetricValue $tone="expense">
                        {formatMoney(card.committedLimit)}
                      </C.MetricValue>
                    </C.MetricBlock>
                  </C.LimitMetrics>

                  <C.CardFooter>
                    <P.SecondaryActionButton
                      type="button"
                      onClick={() => setSelectedCardId(card.id)}
                    >
                      {isSelected ? "Fatura selecionada" : "Ver fatura"}
                    </P.SecondaryActionButton>

                    <P.GhostIconButton
                      type="button"
                      $danger
                      aria-label={`Arquivar cartão ${card.name}`}
                      title="Arquivar cartão"
                      onClick={() => dispatch(archiveCard(card.id))}
                    >
                      <FontAwesomeIcon icon={faTrashCan} aria-hidden="true" />
                    </P.GhostIconButton>
                  </C.CardFooter>
                </C.CardBox>
              );
            })}
          </C.CardsGrid>

          {activeCard && (
            <P.PanelSurface aria-label="Detalhes da fatura">
              <P.PanelHeader>
                <P.PanelTitle>
                  Fatura — {activeCard.nickname || activeCard.name}{" "}
                  {selectedInvoice ? `(${selectedInvoice.competence})` : ""}
                </P.PanelTitle>
                {selectedInvoice && (
                  <P.StatusBadge $variant={invoiceStatusLabel(selectedInvoice.status).variant}>
                    {invoiceStatusLabel(selectedInvoice.status).label}
                  </P.StatusBadge>
                )}
              </P.PanelHeader>

              {timeline.length > 0 && (
                <C.TimelineRow aria-label="Linha do tempo de faturas">
                  {timeline.map((item) => (
                    <C.TimelinePill
                      key={item.id}
                      type="button"
                      $active={selectedInvoice?.competence === item.competence}
                      onClick={() =>
                        dispatch(
                          fetchInvoiceByCompetence({
                            cardId: activeCard.id,
                            competence: item.competence,
                          }),
                        )
                      }
                    >
                      <C.MetricLabel>{item.competence}</C.MetricLabel>
                      <C.MetricValue>{formatMoney(item.remainingBalance)}</C.MetricValue>
                    </C.TimelinePill>
                  ))}
                </C.TimelineRow>
              )}

              {invoiceLoading ? (
                <P.StateBox aria-busy="true">
                  <SkeletonCustom altura="18px" largura="240px" borderRadius="6px" />
                  <SkeletonCustom altura="18px" largura="320px" borderRadius="6px" />
                </P.StateBox>
              ) : selectedInvoice ? (
                <>
                  <C.InvoiceSummaryGrid>
                    <C.MetricBlock>
                      <C.MetricLabel>Total da fatura</C.MetricLabel>
                      <C.MetricValue>{formatMoney(selectedInvoice.netDueAmount)}</C.MetricValue>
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
                  </C.InvoiceSummaryGrid>

                  {selectedInvoice.id && selectedInvoice.remainingBalance > 0 && (
                    <C.PayBar onSubmit={handlePay}>
                      <P.FieldGroup>
                        <P.FieldLabel htmlFor="invoice-pay-amount">
                          Valor do pagamento (total ou parcial)
                        </P.FieldLabel>
                        <P.TextInput
                          id="invoice-pay-amount"
                          type="number"
                          step="0.01"
                          min="0.01"
                          max={selectedInvoice.remainingBalance}
                          placeholder={String(selectedInvoice.remainingBalance)}
                          value={payAmount}
                          onChange={(e) => setPayAmount(e.target.value)}
                        />
                      </P.FieldGroup>

                      <P.PrimaryActionButton type="submit" disabled={actionLoading}>
                        <FontAwesomeIcon
                          icon={actionLoading ? faSpinner : faCheck}
                          spin={actionLoading}
                          aria-hidden="true"
                        />
                        Pagar fatura
                      </P.PrimaryActionButton>

                      {selectedInvoice.status === 3 && (
                        <P.SecondaryActionButton
                          type="button"
                          disabled={actionLoading}
                          onClick={async () => {
                            await dispatch(carryOverInvoice(selectedInvoice.id));
                            dispatch(fetchCards());
                            dispatch(fetchCardTimeline(activeCard.id));
                          }}
                        >
                          <FontAwesomeIcon icon={faForward} aria-hidden="true" />
                          Transportar saldo restante
                        </P.SecondaryActionButton>
                      )}
                    </C.PayBar>
                  )}

                  {selectedInvoice.items.length === 0 ? (
                    <P.StateBox>Nenhum lançamento nesta fatura.</P.StateBox>
                  ) : (
                    <P.DesktopTableWrapper>
                      <P.DataTable>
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
                                <P.ItemTitle>{item.title}</P.ItemTitle>
                              </td>
                              <td>
                                <P.ItemSub>{item.categoryName ?? "Sem categoria"}</P.ItemSub>
                              </td>
                              <td>
                                <P.ItemSub>
                                  {item.installmentCurrent && item.installmentsTotal
                                    ? `${item.installmentCurrent}/${item.installmentsTotal}`
                                    : "À vista"}
                                </P.ItemSub>
                              </td>
                              <td className="col-right">
                                <P.MoneyValue $tone={item.nature === 5 ? "income" : "expense"}>
                                  {formatMoney(item.amount)}
                                </P.MoneyValue>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </P.DataTable>
                    </P.DesktopTableWrapper>
                  )}
                </>
              ) : null}
            </P.PanelSurface>
          )}
        </>
      )}
    </C.CardsContainer>
  );
};

export default CardsPage;
