import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleExclamation,
  faCreditCard,
  faPlus,
  faRotateRight,
} from "@fortawesome/free-solid-svg-icons";
import type { AppDispatch, RootReducer } from "../Store";
import {
  archiveCard,
  clearCardCreateError,
  createCard,
  fetchCards,
  fetchCardTimeline,
  fetchInvoiceByCompetence,
  updateCard,
  type CreateCreditCardPayload,
  type CreditCardItem,
} from "../Store/reducers/cards";
import { useToast } from "../contexts/Toast/useToast";
import Modal from "../components/ModalContainer";
import SkeletonCustom from "../components/SkeletonCustom";
import CardFormPanel from "../components/Cards/CardFormPanel";
import CreditCardGrid from "../components/Cards/CreditCardGrid";
import InvoiceDetailPanel from "../components/Cards/InvoiceDetailPanel";
import * as Shared from "../components/Transacoes/Phase0Styles";
import * as C from "../components/Cards/styles";

const CardsPage = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { showSuccess, showError } = useToast();
  const { items, status, error, creating, createError } = useSelector(
    (state: RootReducer) => state.cards,
  );

  const [showForm, setShowForm] = useState(false);
  const [editingCard, setEditingCard] = useState<CreditCardItem | null>(null);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);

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

  const closeForm = () => {
    dispatch(clearCardCreateError());
    setEditingCard(null);
    setShowForm(false);
  };

  const handleSubmitCard = async (payload: CreateCreditCardPayload) => {
    if (editingCard) {
      const res = await dispatch(updateCard({ id: editingCard.id, payload }));
      if (updateCard.fulfilled.match(res)) {
        showSuccess("Cartão atualizado com sucesso.");
        closeForm();
      } else if (updateCard.rejected.match(res)) {
        showError(res.payload ?? "Erro ao atualizar cartão.");
      }
      return;
    }

    const res = await dispatch(createCard(payload));
    if (createCard.fulfilled.match(res)) {
      showSuccess("Cartão criado com sucesso.");
      closeForm();
      setSelectedCardId(res.payload.id);
    } else if (createCard.rejected.match(res)) {
      showError(res.payload ?? "Erro ao criar cartão.");
    }
  };

  const handleArchiveCard = async (cardId: string) => {
    const res = await dispatch(archiveCard(cardId));
    if (archiveCard.fulfilled.match(res)) {
      showSuccess("Cartão arquivado com sucesso.");
    } else if (archiveCard.rejected.match(res)) {
      showError(res.payload ?? "Erro ao arquivar cartão.");
    }
  };

  return (
    <C.CardsContainer>
      {!isFailed && (
        <C.TopBar>
          <C.SectionMeta>
            {items.length > 0
              ? `${items.length} ${items.length === 1 ? "cartão ativo" : "cartões ativos"}`
              : "Nenhum cartão cadastrado"}
          </C.SectionMeta>
          <Shared.PrimaryActionButton
            type="button"
            onClick={() => {
              setEditingCard(null);
              setShowForm(true);
            }}
          >
            <FontAwesomeIcon icon={faPlus} aria-hidden="true" />
            Novo cartão
          </Shared.PrimaryActionButton>
        </C.TopBar>
      )}

      <Modal
        isOpen={showForm && !isFailed}
        onClose={() => !creating && closeForm()}
        title={editingCard ? "Editar cartão" : "Novo cartão"}
        maxWidth="640px"
      >
        <CardFormPanel
          key={editingCard?.id ?? "new"}
          editingCard={editingCard}
          submitting={creating}
          error={createError}
          onSubmit={handleSubmitCard}
          onClose={closeForm}
        />
      </Modal>

      {status === "loading" ? (
        <Shared.PanelSurface>
          <Shared.StateBox aria-busy="true">
            <SkeletonCustom altura="20px" largura="220px" borderRadius="6px" />
            <SkeletonCustom altura="20px" largura="300px" borderRadius="6px" />
          </Shared.StateBox>
        </Shared.PanelSurface>
      ) : isFailed ? (
        <Shared.PanelSurface>
          <Shared.StateBox role="alert">
            <FontAwesomeIcon icon={faCircleExclamation} aria-hidden="true" />
            <span>{error ?? "Não foi possível carregar os cartões."}</span>
            <Shared.SecondaryActionButton
              type="button"
              onClick={() => dispatch(fetchCards())}
            >
              <FontAwesomeIcon icon={faRotateRight} aria-hidden="true" />
              Tentar novamente
            </Shared.SecondaryActionButton>
          </Shared.StateBox>
        </Shared.PanelSurface>
      ) : items.length === 0 ? (
        <Shared.PanelSurface>
          <Shared.StateBox>
            <FontAwesomeIcon icon={faCreditCard} aria-hidden="true" />
            <span>
              Nenhum cartão cadastrado. Adicione seu primeiro cartão para
              controlar limite e faturas.
            </span>
          </Shared.StateBox>
        </Shared.PanelSurface>
      ) : (
        <>
          <CreditCardGrid
            cards={items}
            activeCardId={activeCard?.id}
            onSelect={setSelectedCardId}
            onEdit={(card) => {
              setEditingCard(card);
              setShowForm(true);
            }}
            onArchive={handleArchiveCard}
          />

          {activeCard && <InvoiceDetailPanel activeCard={activeCard} />}
        </>
      )}
    </C.CardsContainer>
  );
};

export default CardsPage;
