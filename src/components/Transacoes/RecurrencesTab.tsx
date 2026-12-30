import { useEffect, useState, type FormEvent } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBan,
  faCircleExclamation,
  faPause,
  faPenToSquare,
  faPlay,
  faPlus,
  faRotateRight,
  faSpinner,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import type { AppDispatch, RootReducer } from "../../Store";
import {
  cancelRecurrence,
  clearRecurrenceCreateError,
  createRecurrence,
  fetchRecurrences,
  fetchSubscriptionsSummary,
  pauseRecurrence,
  resumeRecurrence,
  updateRecurrenceAmount,
  type RecurrenceDayRule,
  type RecurrenceFrequency,
  type RecurrenceRuleItem,
} from "../../Store/reducers/recurrences";
import { TransactionType } from "../../Utils/Enums/Transacao";
import { obterDataHojeLocal } from "../../Utils/Datas";
import { usePrivacy } from "../../contexts/Privacy/usePrivacy";
import { useToast } from "../../contexts/Toast/useToast";
import { fetchCards } from "../../Store/reducers/cards";
import Modal from "../ModalContainer";
import Button from "../Button";
import { DeleteSection } from "../Delete/styles";
import SkeletonCustom from "../SkeletonCustom";
import * as S from "./Phase0Styles";
import * as C from "../Cards/styles";

const frequencyLabels: Record<RecurrenceFrequency, string> = {
  0: "Semanal",
  1: "Quinzenal",
  2: "Mensal",
  3: "Trimestral",
  4: "Semestral",
  5: "Anual",
};

const dayRuleLabel = (rule: RecurrenceRuleItem) => {
  if (rule.dayRule === 1) return `${rule.billingDay}º dia útil`;
  if (rule.dayRule === 2) return "Último dia útil";
  return `Dia ${rule.billingDay}`;
};

const statusInfo = (status: number) => {
  if (status === 0) return { label: "Ativa", variant: "active" as const };
  if (status === 1) return { label: "Pausada", variant: "paused" as const };
  return { label: "Cancelada", variant: "cancelled" as const };
};

const RecurrencesTab = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { formatMoney } = usePrivacy();
  const { showSuccess, showError } = useToast();
  const { items, subscriptionsSummary, status, error, creating, createError, actionLoadingId } =
    useSelector((state: RootReducer) => state.recurrences);
  const categorias = useSelector((state: RootReducer) => state.categories.items);
  const { items: cards, status: cardsStatus } = useSelector(
    (state: RootReducer) => state.cards,
  );

  const [showForm, setShowForm] = useState(false);
  const [type, setType] = useState<TransactionType>(TransactionType.Despesa);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [frequency, setFrequency] = useState<RecurrenceFrequency>(2);
  const [dayRule, setDayRule] = useState<RecurrenceDayRule>(0);
  const [billingDay, setBillingDay] = useState("10");
  const [autoSettle, setAutoSettle] = useState(false);
  const [categoryId, setCategoryId] = useState("");
  const [creditCardId, setCreditCardId] = useState("");
  const [startDate, setStartDate] = useState(obterDataHojeLocal());
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedEmpty, setSubmittedEmpty] = useState(false);

  const [editingAmountId, setEditingAmountId] = useState<string | null>(null);
  const [newAmountValue, setNewAmountValue] = useState("");
  const [ruleToCancel, setRuleToCancel] = useState<RecurrenceRuleItem | null>(null);

  const resetForm = () => {
    setType(TransactionType.Despesa);
    setTitle("");
    setAmount("");
    setFrequency(2);
    setDayRule(0);
    setBillingDay("10");
    setAutoSettle(false);
    setCategoryId("");
    setCreditCardId("");
    setStartDate(obterDataHojeLocal());
    setFormError(null);
    setSubmittedEmpty(false);
    dispatch(clearRecurrenceCreateError());
  };

  const handleCloseForm = () => {
    if (creating) return;
    resetForm();
    setShowForm(false);
  };

  useEffect(() => {
    if (status === "idle") {
      dispatch(fetchRecurrences());
      dispatch(fetchSubscriptionsSummary());
    }
    if (cardsStatus === "idle") {
      dispatch(fetchCards());
    }
  }, [dispatch, status, cardsStatus]);

  const availableCategories =
    type === TransactionType.Renda ? categorias.receita : categorias.despesa;

  const isFailed = status === "failed" || Boolean(error);
  const isPermissionError = Boolean(error?.toLowerCase().includes("permissão"));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const numericAmount = Number(amount.replace(",", "."));
    if (!title.trim() || !Number.isFinite(numericAmount) || numericAmount <= 0 || !categoryId) {
      setSubmittedEmpty(true);
      setFormError("Preencha descrição, valor maior que zero e categoria.");
      return;
    }

    setSubmittedEmpty(false);
    const result = await dispatch(
      createRecurrence({
        type,
        title: title.trim(),
        amount: numericAmount,
        frequency,
        dayRule,
        billingDay: Number(billingDay) || 1,
        autoSettle: Boolean(creditCardId) || autoSettle,
        categoryId,
        creditCardId: type === TransactionType.Despesa && creditCardId ? creditCardId : null,
        startDate,
      }),
    );

    if (createRecurrence.fulfilled.match(result)) {
      const hadCard = Boolean(creditCardId);
      resetForm();
      setShowForm(false);
      showSuccess("Recorrência criada com sucesso.");
      void dispatch(fetchSubscriptionsSummary());
      if (hadCard) {
        void dispatch(fetchCards());
      }
    } else {
      showError(result.payload ?? "Erro ao criar recorrência.");
    }
  };

  const handleSaveAmount = async (id: string) => {
    const parsed = Number(newAmountValue.replace(",", "."));
    if (!Number.isFinite(parsed) || parsed <= 0) {
      showError("Informe um novo valor maior que zero.");
      return;
    }
    const result = await dispatch(updateRecurrenceAmount({ id, newAmount: parsed }));
    if (updateRecurrenceAmount.fulfilled.match(result)) {
      setEditingAmountId(null);
      setNewAmountValue("");
      showSuccess("Valor da recorrência atualizado.");
      void dispatch(fetchSubscriptionsSummary());
    } else {
      showError(result.payload ?? "Não foi possível reajustar o valor.");
    }
  };

  const handlePause = async (rule: RecurrenceRuleItem) => {
    const res = await dispatch(pauseRecurrence(rule.id));
    if (pauseRecurrence.fulfilled.match(res)) {
      showSuccess("Recorrência pausada.");
      void dispatch(fetchSubscriptionsSummary());
    } else {
      showError(res.payload ?? "Não foi possível pausar a recorrência.");
    }
  };

  const handleResume = async (rule: RecurrenceRuleItem) => {
    const res = await dispatch(resumeRecurrence(rule.id));
    if (resumeRecurrence.fulfilled.match(res)) {
      showSuccess("Recorrência reativada.");
      void dispatch(fetchSubscriptionsSummary());
    } else {
      showError(res.payload ?? "Não foi possível reativar a recorrência.");
    }
  };

  const handleConfirmCancel = async () => {
    if (!ruleToCancel) return;
    const res = await dispatch(cancelRecurrence(ruleToCancel.id));
    if (cancelRecurrence.fulfilled.match(res)) {
      showSuccess("Recorrência cancelada.");
      void dispatch(fetchSubscriptionsSummary());
      setRuleToCancel(null);
    } else {
      showError(res.payload ?? "Não foi possível cancelar a recorrência.");
    }
  };

  const renderRowActions = (rule: RecurrenceRuleItem) => {
    const busy = actionLoadingId === rule.id;
    return (
      <S.ActionsGroup>
        {rule.status !== 2 && (
          <S.GhostIconButton
            type="button"
            disabled={busy}
            aria-label={`Reajustar valor de ${rule.title}`}
            title="Reajustar valor"
            onClick={() => {
              if (editingAmountId === rule.id) {
                setEditingAmountId(null);
                setNewAmountValue("");
              } else {
                setEditingAmountId(rule.id);
                setNewAmountValue(String(rule.currentAmount));
              }
            }}
          >
            <FontAwesomeIcon icon={faPenToSquare} aria-hidden="true" />
          </S.GhostIconButton>
        )}

        {rule.status === 0 && (
          <S.GhostIconButton
            type="button"
            disabled={busy}
            aria-label={`Pausar ${rule.title}`}
            title="Pausar recorrência"
            onClick={() => void handlePause(rule)}
          >
            <FontAwesomeIcon icon={faPause} aria-hidden="true" />
          </S.GhostIconButton>
        )}

        {rule.status === 1 && (
          <S.GhostIconButton
            type="button"
            disabled={busy}
            aria-label={`Reativar ${rule.title}`}
            title="Reativar recorrência"
            onClick={() => void handleResume(rule)}
          >
            <FontAwesomeIcon icon={faPlay} aria-hidden="true" />
          </S.GhostIconButton>
        )}

        {rule.status !== 2 && (
          <S.GhostIconButton
            type="button"
            $danger
            disabled={busy}
            aria-label={`Cancelar ${rule.title}`}
            title="Cancelar recorrência"
            onClick={() => setRuleToCancel(rule)}
          >
            <FontAwesomeIcon icon={faBan} aria-hidden="true" />
          </S.GhostIconButton>
        )}
      </S.ActionsGroup>
    );
  };

  return (
    <S.PanelSurface aria-label="Gerenciamento de recorrências">
      <S.PanelHeader>
        <S.PanelTitle>Recorrências e Assinaturas</S.PanelTitle>
        {!showForm && !isFailed && (
          <S.PrimaryActionButton type="button" onClick={() => setShowForm(true)}>
            <FontAwesomeIcon icon={faPlus} aria-hidden="true" />
            Nova recorrência
          </S.PrimaryActionButton>
        )}
      </S.PanelHeader>

      {!isFailed && subscriptionsSummary && subscriptionsSummary.activeCount > 0 && (
        <C.SubscriptionsKpiGrid aria-label="Resumo de assinaturas">
          <C.KpiMiniCard>
            <C.MetricLabel>Custo Mensal (Assinaturas)</C.MetricLabel>
            <C.MetricValue $tone="expense">
              {formatMoney(subscriptionsSummary.monthlyTotal)}
            </C.MetricValue>
          </C.KpiMiniCard>
          <C.KpiMiniCard>
            <C.MetricLabel>Custo Anualizado</C.MetricLabel>
            <C.MetricValue $tone="expense">
              {formatMoney(subscriptionsSummary.annualizedTotal)}
            </C.MetricValue>
          </C.KpiMiniCard>
          <C.KpiMiniCard>
            <C.MetricLabel>Assinaturas Ativas</C.MetricLabel>
            <C.MetricValue>{subscriptionsSummary.activeCount}</C.MetricValue>
          </C.KpiMiniCard>
        </C.SubscriptionsKpiGrid>
      )}

      {showForm && !isFailed && (
        <S.FormPanel onSubmit={handleSubmit} noValidate>
          <S.FormHeader>
            <S.FormHeading>Nova recorrência</S.FormHeading>
            <S.GhostIconButton
              type="button"
              disabled={creating}
              aria-label="Fechar formulário"
              title="Fechar formulário"
              onClick={handleCloseForm}
            >
              <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
            </S.GhostIconButton>
          </S.FormHeader>

          <S.FormFieldsGrid>
            <S.FieldGroup>
              <S.FieldLabel htmlFor="rec-type">Tipo</S.FieldLabel>
              <S.SelectInput
                id="rec-type"
                disabled={creating}
                value={type}
                onChange={(e) => {
                  setType(Number(e.target.value) as TransactionType);
                  setCategoryId("");
                }}
              >
                <option value={TransactionType.Despesa}>Despesa fixa / Assinatura</option>
                <option value={TransactionType.Renda}>Receita recorrente</option>
              </S.SelectInput>
            </S.FieldGroup>

            <S.FieldGroup>
              <S.FieldLabel htmlFor="rec-title">Descrição</S.FieldLabel>
              <S.TextInput
                id="rec-title"
                type="text"
                disabled={creating}
                aria-invalid={submittedEmpty && !title.trim()}
                placeholder="Ex.: Netflix, Aluguel, Salário"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </S.FieldGroup>

            <S.FieldGroup>
              <S.FieldLabel htmlFor="rec-amount">Valor (R$)</S.FieldLabel>
              <S.TextInput
                id="rec-amount"
                type="text"
                inputMode="decimal"
                disabled={creating}
                aria-invalid={
                  submittedEmpty &&
                  (!Number.isFinite(Number(amount.replace(",", "."))) ||
                    Number(amount.replace(",", ".")) <= 0)
                }
                placeholder="0,00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </S.FieldGroup>

            <S.FieldGroup>
              <S.FieldLabel htmlFor="rec-category">Categoria</S.FieldLabel>
              <S.SelectInput
                id="rec-category"
                disabled={creating}
                aria-invalid={submittedEmpty && !categoryId}
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
              >
                <option value="">Selecione</option>
                {availableCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </S.SelectInput>
            </S.FieldGroup>

            <S.FieldGroup>
              <S.FieldLabel htmlFor="rec-freq">Periodicidade</S.FieldLabel>
              <S.SelectInput
                id="rec-freq"
                value={frequency}
                onChange={(e) => setFrequency(Number(e.target.value) as RecurrenceFrequency)}
              >
                <option value={2}>Mensal</option>
                <option value={0}>Semanal</option>
                <option value={1}>Quinzenal</option>
                <option value={3}>Trimestral</option>
                <option value={4}>Semestral</option>
                <option value={5}>Anual</option>
              </S.SelectInput>
            </S.FieldGroup>

            <S.FieldGroup>
              <S.FieldLabel htmlFor="rec-day-rule">Regra de vencimento</S.FieldLabel>
              <S.SelectInput
                id="rec-day-rule"
                value={dayRule}
                onChange={(e) => setDayRule(Number(e.target.value) as RecurrenceDayRule)}
              >
                <option value={0}>Dia fixo</option>
                <option value={1}>N-ésimo dia útil</option>
                <option value={2}>Último dia útil</option>
              </S.SelectInput>
            </S.FieldGroup>

            {dayRule !== 2 && (
              <S.FieldGroup>
                <S.FieldLabel htmlFor="rec-day">
                  {dayRule === 1 ? "Nº do dia útil" : "Dia do mês"}
                </S.FieldLabel>
                <S.TextInput
                  id="rec-day"
                  type="number"
                  min={1}
                  max={dayRule === 1 ? 23 : 31}
                  value={billingDay}
                  onChange={(e) => setBillingDay(e.target.value)}
                  required
                />
              </S.FieldGroup>
            )}

            <S.FieldGroup>
              <S.FieldLabel htmlFor="rec-start">Data de início</S.FieldLabel>
              <S.TextInput
                id="rec-start"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </S.FieldGroup>

            {type === TransactionType.Despesa && cards.length > 0 && (
              <S.FieldGroup>
                <S.FieldLabel htmlFor="rec-card">Meio de pagamento</S.FieldLabel>
                <S.SelectInput
                  id="rec-card"
                  value={creditCardId}
                  onChange={(e) => setCreditCardId(e.target.value)}
                >
                  <option value="">Carteira padrão</option>
                  {cards.map((card) => (
                    <option key={card.id} value={card.id}>
                      Cartão: {card.nickname || card.name}
                    </option>
                  ))}
                </S.SelectInput>
              </S.FieldGroup>
            )}

            <S.FieldGroup>
              <S.FieldLabel htmlFor="rec-autosettle">Efetivação automática</S.FieldLabel>
              <S.SelectInput
                id="rec-autosettle"
                value={autoSettle ? "true" : "false"}
                onChange={(e) => setAutoSettle(e.target.value === "true")}
              >
                <option value="false">Nasce Pendente (dar baixa manual)</option>
                <option value="true">Efetivar automaticamente no vencimento</option>
              </S.SelectInput>
            </S.FieldGroup>
          </S.FormFieldsGrid>

          <S.FormFooter>
            <S.SecondaryActionButton
              type="button"
              disabled={creating}
              onClick={handleCloseForm}
            >
              Cancelar
            </S.SecondaryActionButton>
            <S.PrimaryActionButton type="submit" disabled={creating}>
              {creating && <FontAwesomeIcon icon={faSpinner} spin aria-hidden="true" />}
              {creating ? "Salvando..." : "Salvar recorrência"}
            </S.PrimaryActionButton>
          </S.FormFooter>

          {(formError || createError) && (
            <S.FormErrorBanner role="alert">
              <FontAwesomeIcon icon={faCircleExclamation} aria-hidden="true" />
              <span>{formError ?? createError}</span>
            </S.FormErrorBanner>
          )}
        </S.FormPanel>
      )}

      {isFailed ? (
        <S.ErrorStateBox role="alert">
          <FontAwesomeIcon icon={faCircleExclamation} size="lg" aria-hidden="true" />
          <strong>{error ?? "Não foi possível carregar as recorrências."}</strong>
          {isPermissionError && (
            <S.StateHint>
              Seu usuário não possui permissão (FIN:TRN_LER / FIN:TRN_CRIAR) para gerenciar
              recorrências.
            </S.StateHint>
          )}
          <S.SecondaryActionButton type="button" onClick={() => dispatch(fetchRecurrences())}>
            <FontAwesomeIcon icon={faRotateRight} aria-hidden="true" />
            Tentar novamente
          </S.SecondaryActionButton>
        </S.ErrorStateBox>
      ) : status === "loading" && items.length === 0 ? (
        <>
          <S.DesktopTableWrapper aria-busy="true" aria-label="Carregando recorrências">
            <S.DataTable>
              <thead>
                <tr>
                  <th>Descrição</th>
                  <th>Categoria</th>
                  <th>Vencimento</th>
                  <th>Status</th>
                  <th className="col-right">Valor</th>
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
                      <SkeletonCustom altura="16px" largura="120px" borderRadius="6px" />
                    </td>
                    <td>
                      <SkeletonCustom altura="22px" largura="68px" borderRadius="999px" />
                    </td>
                    <td className="col-right">
                      <SkeletonCustom altura="16px" largura="84px" borderRadius="6px" />
                    </td>
                    <td className="col-center">
                      <SkeletonCustom altura="28px" largura="88px" borderRadius="8px" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </S.DataTable>
          </S.DesktopTableWrapper>

          <S.MobileCardList aria-busy="true" aria-label="Carregando recorrências">
            {[0, 1, 2].map((row) => (
              <S.MobileCard key={row}>
                <S.MobileCardHeader>
                  <SkeletonCustom altura="18px" largura="150px" borderRadius="6px" />
                  <SkeletonCustom altura="22px" largura="64px" borderRadius="999px" />
                </S.MobileCardHeader>
                <SkeletonCustom altura="14px" largura="200px" borderRadius="6px" />
                <S.MobileCardFooter>
                  <SkeletonCustom altura="18px" largura="92px" borderRadius="6px" />
                  <SkeletonCustom altura="36px" largura="108px" borderRadius="8px" />
                </S.MobileCardFooter>
              </S.MobileCard>
            ))}
          </S.MobileCardList>
        </>
      ) : items.length === 0 ? (
        !showForm && (
          <S.StateBox>
            <span>Nenhuma recorrência cadastrada.</span>
            <S.PrimaryActionButton type="button" onClick={() => setShowForm(true)}>
              <FontAwesomeIcon icon={faPlus} aria-hidden="true" />
              Nova recorrência
            </S.PrimaryActionButton>
          </S.StateBox>
        )
      ) : (
        <>
          <S.DesktopTableWrapper>
            <S.DataTable>
              <thead>
                <tr>
                  <th>Descrição</th>
                  <th>Categoria</th>
                  <th>Vencimento</th>
                  <th>Status</th>
                  <th className="col-right">Valor</th>
                  <th className="col-center">Ações</th>
                </tr>
              </thead>
              <tbody>
                {items.map((rule) => {
                  const st = statusInfo(rule.status);
                  const busy = actionLoadingId === rule.id;
                  return (
                    <tr key={rule.id}>
                      <td>
                        <S.ItemTitle>{rule.title}</S.ItemTitle>
                      </td>
                      <td>
                        <S.ItemSub>{rule.categoryName ?? "Sem categoria"}</S.ItemSub>
                      </td>
                      <td>
                        <S.ItemSub>
                          {frequencyLabels[rule.frequency]} • {dayRuleLabel(rule)}
                        </S.ItemSub>
                      </td>
                      <td>
                        <S.StatusBadge $variant={st.variant}>{st.label}</S.StatusBadge>
                      </td>
                      <td className="col-right">
                        {editingAmountId === rule.id ? (
                          <S.ActionsGroup>
                            <S.InlineAmountInput
                              aria-label="Novo valor da recorrência"
                              type="number"
                              step="0.01"
                              min="0.01"
                              disabled={busy}
                              value={newAmountValue}
                              onChange={(e) => setNewAmountValue(e.target.value)}
                            />
                            <S.PrimaryActionButton
                              type="button"
                              disabled={busy}
                              onClick={() => void handleSaveAmount(rule.id)}
                            >
                              {busy ? "Salvando..." : "Salvar"}
                            </S.PrimaryActionButton>
                            <S.SecondaryActionButton
                              type="button"
                              disabled={busy}
                              onClick={() => {
                                setEditingAmountId(null);
                                setNewAmountValue("");
                              }}
                            >
                              Cancelar
                            </S.SecondaryActionButton>
                          </S.ActionsGroup>
                        ) : (
                          <S.MoneyValue
                            $tone={rule.type === TransactionType.Renda ? "income" : "expense"}
                          >
                            {formatMoney(rule.currentAmount)}
                          </S.MoneyValue>
                        )}
                      </td>
                      <td className="col-center">{renderRowActions(rule)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </S.DataTable>
          </S.DesktopTableWrapper>

          <S.MobileCardList>
            {items.map((rule) => {
              const st = statusInfo(rule.status);
              const busy = actionLoadingId === rule.id;
              return (
                <S.MobileCard key={rule.id}>
                  <S.MobileCardHeader>
                    <div>
                      <S.ItemTitle>{rule.title}</S.ItemTitle>
                      <div>
                        <S.ItemSub>
                          {rule.categoryName ?? "Sem categoria"} • {frequencyLabels[rule.frequency]}{" "}
                          • {dayRuleLabel(rule)}
                        </S.ItemSub>
                      </div>
                    </div>
                    <S.StatusBadge $variant={st.variant}>{st.label}</S.StatusBadge>
                  </S.MobileCardHeader>

                  <S.MobileCardFooter>
                    {editingAmountId === rule.id ? (
                      <S.ActionsGroup>
                        <S.InlineAmountInput
                          aria-label="Novo valor da recorrência"
                          type="number"
                          step="0.01"
                          min="0.01"
                          disabled={busy}
                          value={newAmountValue}
                          onChange={(e) => setNewAmountValue(e.target.value)}
                        />
                        <S.PrimaryActionButton
                          type="button"
                          disabled={busy}
                          onClick={() => void handleSaveAmount(rule.id)}
                        >
                          {busy ? "Salvando..." : "Salvar"}
                        </S.PrimaryActionButton>
                        <S.SecondaryActionButton
                          type="button"
                          disabled={busy}
                          onClick={() => {
                            setEditingAmountId(null);
                            setNewAmountValue("");
                          }}
                        >
                          Cancelar
                        </S.SecondaryActionButton>
                      </S.ActionsGroup>
                    ) : (
                      <S.MoneyValue
                        $tone={rule.type === TransactionType.Renda ? "income" : "expense"}
                      >
                        {formatMoney(rule.currentAmount)}
                      </S.MoneyValue>
                    )}

                    {renderRowActions(rule)}
                  </S.MobileCardFooter>
                </S.MobileCard>
              );
            })}
          </S.MobileCardList>
        </>
      )}

      <Modal
        isOpen={ruleToCancel !== null}
        onClose={() => {
          if (actionLoadingId !== ruleToCancel?.id) setRuleToCancel(null);
        }}
        title="Cancelar recorrência"
        maxWidth="420px"
      >
        <DeleteSection>
          {ruleToCancel && (
            <>
              <p className="title-delete">Deseja cancelar a recorrência:</p>
              <p className="desp-name">{ruleToCancel.title}?</p>
              <div className="button-container">
                <Button
                  type="button"
                  variant="secondary"
                  padding="small"
                  disabled={actionLoadingId === ruleToCancel.id}
                  onClick={() => setRuleToCancel(null)}
                >
                  Voltar
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  padding="small"
                  disabled={actionLoadingId === ruleToCancel.id}
                  onClick={() => void handleConfirmCancel()}
                >
                  {actionLoadingId === ruleToCancel.id
                    ? "Cancelando..."
                    : "Confirmar cancelamento"}
                </Button>
              </div>
            </>
          )}
        </DeleteSection>
      </Modal>
    </S.PanelSurface>
  );
};

export default RecurrencesTab;
