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
import * as Shared from "../components/Transacoes/Phase0Styles";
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
          <Shared.PrimaryActionButton type="button" onClick={() => setShowForm(true)}>
            <FontAwesomeIcon icon={faPlus} aria-hidden="true" />
            Novo cartão
          </Shared.PrimaryActionButton>
        )}
      </C.TopBar>

      {showForm && !isFailed && (
        <Shared.PanelSurface>
          <Shared.FormPanel onSubmit={handleCreate}>
            <Shared.FormHeader>
              <Shared.FormHeading>Novo cartão de crédito</Shared.FormHeading>
              <Shared.GhostIconButton
                type="button"
                aria-label="Fechar formulário"
                title="Fechar formulário"
                onClick={() => {
                  dispatch(clearCardCreateError());
                  setShowForm(false);
                }}
              >
                <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
              </Shared.GhostIconButton>
            </Shared.FormHeader>

            <Shared.FormFieldsGrid>
              <Shared.FieldGroup>
                <Shared.FieldLabel htmlFor="card-name">Nome do cartão</Shared.FieldLabel>
                <Shared.TextInput
                  id="card-name"
                  type="text"
                  placeholder="Ex.: Nubank Ultravioleta"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </Shared.FieldGroup>

              <Shared.FieldGroup>
                <Shared.FieldLabel htmlFor="card-nick">Apelido (opcional)</Shared.FieldLabel>
                <Shared.TextInput
                  id="card-nick"
                  type="text"
                  placeholder="Ex.: Cartão Roxo"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                />
              </Shared.FieldGroup>

              <Shared.FieldGroup>
                <Shared.FieldLabel htmlFor="card-brand">Bandeira</Shared.FieldLabel>
                <Shared.SelectInput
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
                </Shared.SelectInput>
              </Shared.FieldGroup>

              <Shared.FieldGroup>
                <Shared.FieldLabel htmlFor="card-digits">Últimos 4 dígitos</Shared.FieldLabel>
                <Shared.TextInput
                  id="card-digits"
                  type="text"
                  maxLength={4}
                  placeholder="1234"
                  value={lastFourDigits}
                  onChange={(e) => setLastFourDigits(e.target.value.replace(/\D/g, ""))}
                />
              </Shared.FieldGroup>

              <Shared.FieldGroup>
                <Shared.FieldLabel htmlFor="card-limit">Limite total (R$)</Shared.FieldLabel>
                <Shared.TextInput
                  id="card-limit"
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="5000,00"
                  value={creditLimit}
                  onChange={(e) => setCreditLimit(e.target.value)}
                  required
                />
              </Shared.FieldGroup>

              <Shared.FieldGroup>
                <Shared.FieldLabel htmlFor="card-closing">Dia de fechamento</Shared.FieldLabel>
                <Shared.TextInput
                  id="card-closing"
                  type="number"
                  min={1}
                  max={31}
                  value={closingDay}
                  onChange={(e) => setClosingDay(e.target.value)}
                  required
                />
              </Shared.FieldGroup>

              <Shared.FieldGroup>
                <Shared.FieldLabel htmlFor="card-due">Dia de vencimento</Shared.FieldLabel>
                <Shared.TextInput
                  id="card-due"
                  type="number"
                  min={1}
                  max={31}
                  value={dueDay}
                  onChange={(e) => setDueDay(e.target.value)}
                  required
                />
              </Shared.FieldGroup>
            </Shared.FormFieldsGrid>

            <Shared.FormFooter>
              <Shared.SecondaryActionButton
                type="button"
                disabled={creating}
                onClick={() => {
                  dispatch(clearCardCreateError());
                  setShowForm(false);
                }}
              >
                Cancelar
              </Shared.SecondaryActionButton>
              <Shared.PrimaryActionButton type="submit" disabled={creating}>
                {creating && <FontAwesomeIcon icon={faSpinner} spin aria-hidden="true" />}
                {creating ? "Salvando..." : "Salvar cartão"}
              </Shared.PrimaryActionButton>
            </Shared.FormFooter>

            {createError && (
              <Shared.FormErrorBanner role="alert">
                <FontAwesomeIcon icon={faCircleExclamation} aria-hidden="true" />
                <span>{createError}</span>
              </Shared.FormErrorBanner>
            )}
          </Shared.FormPanel>
        </Shared.PanelSurface>
      )}

      {isFailed ? (
        <Shared.PanelSurface>
          <Shared.ErrorStateBox role="alert">
            <FontAwesomeIcon icon={faCircleExclamation} size="lg" aria-hidden="true" />
            <strong>{error ?? "Não foi possível carregar os cartões."}</strong>
            <Shared.SecondaryActionButton type="button" onClick={() => dispatch(fetchCards())}>
              <FontAwesomeIcon icon={faRotateRight} aria-hidden="true" />
              Tentar novamente
            </Shared.SecondaryActionButton>
          </Shared.ErrorStateBox>
        </Shared.PanelSurface>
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
          <Shared.PanelSurface>
            <Shared.StateBox>
              <FontAwesomeIcon icon={faCreditCard} size="lg" aria-hidden="true" />
              <span>Nenhum cartão de crédito cadastrado.</span>
              <Shared.PrimaryActionButton type="button" onClick={() => setShowForm(true)}>
                <FontAwesomeIcon icon={faPlus} aria-hidden="true" />
                Novo cartão
              </Shared.PrimaryActionButton>
            </Shared.StateBox>
          </Shared.PanelSurface>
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
                    <Shared.SecondaryActionButton
                      type="button"
                      onClick={() => setSelectedCardId(card.id)}
                    >
                      {isSelected ? "Fatura selecionada" : "Ver fatura"}
                    </Shared.SecondaryActionButton>

                    <Shared.GhostIconButton
                      type="button"
                      $danger
                      aria-label={`Arquivar cartão ${card.name}`}
                      title="Arquivar cartão"
                      onClick={() => dispatch(archiveCard(card.id))}
                    >
                      <FontAwesomeIcon icon={faTrashCan} aria-hidden="true" />
                    </Shared.GhostIconButton>
                  </C.CardFooter>
                </C.CardBox>
              );
            })}
          </C.CardsGrid>

          {activeCard && (
            <Shared.PanelSurface aria-label="Detalhes da fatura">
              <Shared.PanelHeader>
                <Shared.PanelTitle>
                  Fatura — {activeCard.nickname || activeCard.name}{" "}
                  {selectedInvoice ? `(${selectedInvoice.competence})` : ""}
                </Shared.PanelTitle>
                {selectedInvoice && (
                  <Shared.StatusBadge $variant={invoiceStatusLabel(selectedInvoice.status).variant}>
                    {invoiceStatusLabel(selectedInvoice.status).label}
                  </Shared.StatusBadge>
                )}
              </Shared.PanelHeader>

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
                <Shared.StateBox aria-busy="true">
                  <SkeletonCustom altura="18px" largura="240px" borderRadius="6px" />
                  <SkeletonCustom altura="18px" largura="320px" borderRadius="6px" />
                </Shared.StateBox>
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
                          placeholder={String(selectedInvoice.remainingBalance)}
                          value={payAmount}
                          onChange={(e) => setPayAmount(e.target.value)}
                        />
                      </Shared.FieldGroup>

                      <Shared.PrimaryActionButton type="submit" disabled={actionLoading}>
                        <FontAwesomeIcon
                          icon={actionLoading ? faSpinner : faCheck}
                          spin={actionLoading}
                          aria-hidden="true"
                        />
                        Pagar fatura
                      </Shared.PrimaryActionButton>

                      {selectedInvoice.status === 3 && (
                        <Shared.SecondaryActionButton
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
                        </Shared.SecondaryActionButton>
                      )}
                    </C.PayBar>
                  )}

                  {selectedInvoice.items.length === 0 ? (
                    <Shared.StateBox>Nenhum lançamento nesta fatura.</Shared.StateBox>
                  ) : (
                    <Shared.DesktopTableWrapper>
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
                                <Shared.ItemSub>{item.categoryName ?? "Sem categoria"}</Shared.ItemSub>
                              </td>
                              <td>
                                <Shared.ItemSub>
                                  {item.installmentCurrent && item.installmentsTotal
                                    ? `${item.installmentCurrent}/${item.installmentsTotal}`
                                    : "À vista"}
                                </Shared.ItemSub>
                              </td>
                              <td className="col-right">
                                <Shared.MoneyValue $tone={item.nature === 5 ? "income" : "expense"}>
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
          )}
        </>
      )}
    </C.CardsContainer>
  );
};

export default CardsPage;
