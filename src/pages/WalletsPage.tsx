import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRightArrowLeft,
  faBoxArchive,
  faCircleExclamation,
  faPenToSquare,
  faPlus,
  faRotateRight,
  faScaleBalanced,
  faSpinner,
  faStar,
  faWallet,
} from "@fortawesome/free-solid-svg-icons";
import type { AppDispatch, RootReducer } from "../Store";
import {
  adjustWalletBalance,
  allocateReserve,
  archiveWallet,
  clearWalletActionError,
  createWallet,
  createWalletReserve,
  deleteWalletReserve,
  redeemReserve,
  setDefaultWallet,
  transferBetweenWallets,
  updateWallet,
  updateWalletReserve,
  type AdjustWalletBalancePayload,
  type CreateWalletPayload,
  type CreateWalletReservePayload,
  type TransferBetweenWalletsPayload,
  type UpdateWalletPayload,
  type UpdateWalletReservePayload,
  type WalletItem,
} from "../Store/reducers/wallets";
import {
  fetchBalanceSummary,
  fetchSaldoTotal,
  fetchTransactionsPeriod,
} from "../Store/reducers/transactions";
import useWallets from "../Hooks/useWallets";
import { usePrivacy } from "../contexts/Privacy/usePrivacy";
import { useToast } from "../contexts/Toast/useToast";
import Modal from "../components/ModalContainer";
import Button from "../components/Button";
import SkeletonCustom from "../components/SkeletonCustom";
import WalletFormPanel from "../components/Wallets/WalletFormPanel";
import WalletTransferPanel from "../components/Wallets/WalletTransferPanel";
import WalletAdjustPanel from "../components/Wallets/WalletAdjustPanel";
import WalletsSummaryBar from "../components/Wallets/WalletsSummaryBar";
import WalletCardGrid from "../components/Wallets/WalletCardGrid";
import WalletReservesSection from "../components/Wallets/WalletReservesSection";
import { WALLET_TYPE_LABELS } from "../components/Wallets/constants";
import * as Shared from "../components/Transacoes/Phase0Styles";
import * as W from "../components/Wallets/styles";

const WalletsPage = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { formatMoney } = usePrivacy();
  const { showSuccess, showError } = useToast();
  const {
    wallets: items,
    defaultWallet,
    status,
    error,
    actionLoading,
    actionError,
    refreshWallets,
  } = useWallets();
  const { startDate, endDate } = useSelector(
    (state: RootReducer) => state.transactions.periodoSelecionado,
  );

  const [selectedWalletId, setSelectedWalletId] = useState<string | null>(null);
  const [activePanel, setActivePanel] = useState<
    "none" | "form" | "transfer" | "adjust"
  >("none");
  const [editingWallet, setEditingWallet] = useState<WalletItem | null>(null);
  const [adjustingWallet, setAdjustingWallet] = useState<WalletItem | null>(
    null,
  );
  const [walletToArchive, setWalletToArchive] = useState<WalletItem | null>(
    null,
  );

  const activeWallet =
    items.find((w) => w.id === selectedWalletId) ?? defaultWallet ?? undefined;

  const syncGlobalCash = () => {
    void dispatch(fetchSaldoTotal());
    void dispatch(fetchBalanceSummary());
    if (startDate && endDate) {
      void dispatch(
        fetchTransactionsPeriod({ startDate, endDate, silent: true }),
      );
    }
  };

  const closePanels = () => {
    dispatch(clearWalletActionError());
    setActivePanel("none");
    setEditingWallet(null);
    setAdjustingWallet(null);
  };

  const handleCreateWallet = async (payload: CreateWalletPayload) => {
    const res = await dispatch(createWallet(payload));
    if (createWallet.fulfilled.match(res)) {
      setSelectedWalletId(res.payload.id);
      syncGlobalCash();
      showSuccess("Carteira criada com sucesso.");
      closePanels();
    } else if (createWallet.rejected.match(res)) {
      showError(res.payload ?? "Erro ao criar carteira.");
    }
  };

  const handleUpdateWallet = async (
    id: string,
    payload: UpdateWalletPayload,
  ) => {
    const res = await dispatch(updateWallet({ id, payload }));
    if (updateWallet.fulfilled.match(res)) {
      showSuccess("Carteira atualizada com sucesso.");
      closePanels();
    } else if (updateWallet.rejected.match(res)) {
      showError(res.payload ?? "Erro ao atualizar carteira.");
    }
  };

  const handleSetDefault = async (walletId: string) => {
    const res = await dispatch(setDefaultWallet(walletId));
    if (setDefaultWallet.fulfilled.match(res)) {
      showSuccess("Carteira definida como padrão.");
    } else if (setDefaultWallet.rejected.match(res)) {
      showError(res.payload ?? "Erro ao definir carteira padrão.");
    }
  };

  const handleTransfer = async (payload: TransferBetweenWalletsPayload) => {
    const res = await dispatch(transferBetweenWallets(payload));
    if (transferBetweenWallets.fulfilled.match(res)) {
      syncGlobalCash();
      showSuccess("Transferência realizada com sucesso.");
      closePanels();
    } else if (transferBetweenWallets.rejected.match(res)) {
      showError(res.payload ?? "Erro ao realizar transferência.");
    }
  };

  const handleAdjust = async (
    walletId: string,
    payload: AdjustWalletBalancePayload,
  ) => {
    const res = await dispatch(adjustWalletBalance({ id: walletId, payload }));
    if (adjustWalletBalance.fulfilled.match(res)) {
      syncGlobalCash();
      showSuccess("Saldo conciliado com sucesso.");
      closePanels();
    } else if (adjustWalletBalance.rejected.match(res)) {
      showError(res.payload ?? "Erro ao conciliar saldo.");
    }
  };

  const handleConfirmArchive = async () => {
    if (!walletToArchive) return;
    const res = await dispatch(archiveWallet(walletToArchive.id));
    if (archiveWallet.fulfilled.match(res)) {
      syncGlobalCash();
      showSuccess("Carteira arquivada com sucesso.");
      setWalletToArchive(null);
    } else if (archiveWallet.rejected.match(res)) {
      showError(res.payload ?? "Erro ao arquivar carteira.");
    }
  };

  const handleCreateReserve = async (
    payload: CreateWalletReservePayload,
  ): Promise<boolean> => {
    if (!activeWallet) return false;
    const res = await dispatch(
      createWalletReserve({ walletId: activeWallet.id, payload }),
    );
    if (createWalletReserve.fulfilled.match(res)) {
      showSuccess("Caixinha criada com sucesso.");
      void refreshWallets();
      return true;
    }
    if (createWalletReserve.rejected.match(res)) {
      showError(res.payload ?? "Erro ao criar caixinha.");
    }
    return false;
  };

  const handleUpdateReserve = async (
    reserveId: string,
    payload: UpdateWalletReservePayload,
  ): Promise<boolean> => {
    if (!activeWallet) return false;
    const res = await dispatch(
      updateWalletReserve({ walletId: activeWallet.id, reserveId, payload }),
    );
    if (updateWalletReserve.fulfilled.match(res)) {
      showSuccess("Caixinha atualizada com sucesso.");
      void refreshWallets();
      return true;
    }
    if (updateWalletReserve.rejected.match(res)) {
      showError(res.payload ?? "Erro ao atualizar caixinha.");
    }
    return false;
  };

  const handleAllocateReserve = async (
    reserveId: string,
    amount: number,
  ): Promise<boolean> => {
    if (!activeWallet) return false;
    const res = await dispatch(
      allocateReserve({ walletId: activeWallet.id, reserveId, amount }),
    );
    if (allocateReserve.fulfilled.match(res)) {
      showSuccess("Valor guardado na caixinha.");
      void refreshWallets();
      return true;
    }
    if (allocateReserve.rejected.match(res)) {
      showError(res.payload ?? "Erro ao guardar valor na caixinha.");
    }
    return false;
  };

  const handleRedeemReserve = async (
    reserveId: string,
    amount: number,
  ): Promise<boolean> => {
    if (!activeWallet) return false;
    const res = await dispatch(
      redeemReserve({ walletId: activeWallet.id, reserveId, amount }),
    );
    if (redeemReserve.fulfilled.match(res)) {
      showSuccess("Valor resgatado da caixinha.");
      void refreshWallets();
      return true;
    }
    if (redeemReserve.rejected.match(res)) {
      showError(res.payload ?? "Erro ao resgatar valor da caixinha.");
    }
    return false;
  };

  const handleDeleteReserve = async (reserveId: string): Promise<boolean> => {
    if (!activeWallet) return false;
    const res = await dispatch(
      deleteWalletReserve({ walletId: activeWallet.id, reserveId }),
    );
    if (deleteWalletReserve.fulfilled.match(res)) {
      showSuccess("Caixinha excluída.");
      void refreshWallets();
      return true;
    }
    if (deleteWalletReserve.rejected.match(res)) {
      showError(res.payload ?? "Erro ao excluir caixinha.");
    }
    return false;
  };

  const isFailed = status === "failed" || Boolean(error);

  return (
    <W.WalletsContainer>
      {!isFailed && items.length > 0 && <WalletsSummaryBar wallets={items} />}

      {!isFailed && (
        <W.TopBar>
          <W.SectionMeta>
            {items.length > 0
              ? `${items.length} ${items.length === 1 ? "carteira ativa" : "carteiras ativas"}`
              : "Nenhuma carteira cadastrada"}
          </W.SectionMeta>
          <W.TopActions>
            {items.length >= 2 && (
              <Shared.SecondaryActionButton
                type="button"
                onClick={() => {
                  dispatch(clearWalletActionError());
                  setActivePanel("transfer");
                }}
              >
                <FontAwesomeIcon
                  icon={faArrowRightArrowLeft}
                  aria-hidden="true"
                />
                Transferir
              </Shared.SecondaryActionButton>
            )}
            <Shared.PrimaryActionButton
              type="button"
              onClick={() => {
                dispatch(clearWalletActionError());
                setEditingWallet(null);
                setActivePanel("form");
              }}
            >
              <FontAwesomeIcon icon={faPlus} aria-hidden="true" />
              Nova carteira
            </Shared.PrimaryActionButton>
          </W.TopActions>
        </W.TopBar>
      )}

      <Modal
        isOpen={activePanel === "form"}
        onClose={() => !actionLoading && closePanels()}
        title={editingWallet ? "Editar carteira" : "Nova carteira"}
        maxWidth="560px"
      >
        <WalletFormPanel
          key={editingWallet?.id ?? "new-wallet"}
          editingWallet={editingWallet}
          submitting={actionLoading}
          error={actionError}
          onCreate={handleCreateWallet}
          onUpdate={handleUpdateWallet}
          onClose={closePanels}
        />
      </Modal>

      <Modal
        isOpen={activePanel === "transfer" && items.length >= 2}
        onClose={() => !actionLoading && closePanels()}
        title="Transferir entre carteiras"
        maxWidth="560px"
      >
        <WalletTransferPanel
          wallets={items}
          submitting={actionLoading}
          error={actionError}
          onSubmit={handleTransfer}
          onClose={closePanels}
        />
      </Modal>

      <Modal
        isOpen={activePanel === "adjust" && adjustingWallet !== null}
        onClose={() => !actionLoading && closePanels()}
        title="Conciliar saldo"
        maxWidth="520px"
      >
        {adjustingWallet && (
          <WalletAdjustPanel
            key={adjustingWallet.id}
            wallet={adjustingWallet}
            submitting={actionLoading}
            error={actionError}
            onSubmit={handleAdjust}
            onClose={closePanels}
          />
        )}
      </Modal>

      <Modal
        isOpen={walletToArchive !== null}
        onClose={() => !actionLoading && setWalletToArchive(null)}
        title="Arquivar carteira"
        maxWidth="440px"
      >
        <W.ArchiveModalBody>
          <p>
            Deseja arquivar a carteira{" "}
            <strong>
              {walletToArchive?.nickname || walletToArchive?.name}
            </strong>
            ? Ela precisa estar com saldo zerado, sem caixinhas com saldo e sem
            cartões ativos vinculados.
          </p>
          <div className="modal-actions">
            <Button
              type="button"
              variant="secondary"
              padding="small"
              disabled={actionLoading}
              onClick={() => setWalletToArchive(null)}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="danger"
              padding="small"
              disabled={actionLoading}
              onClick={() => void handleConfirmArchive()}
            >
              {actionLoading ? (
                <>
                  <FontAwesomeIcon icon={faSpinner} spin aria-hidden="true" />{" "}
                  Arquivando...
                </>
              ) : (
                "Arquivar"
              )}
            </Button>
          </div>
        </W.ArchiveModalBody>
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
            <span>{error ?? "Não foi possível carregar as carteiras."}</span>
            <Shared.SecondaryActionButton
              type="button"
              onClick={() => void refreshWallets()}
            >
              <FontAwesomeIcon icon={faRotateRight} aria-hidden="true" />
              Tentar novamente
            </Shared.SecondaryActionButton>
          </Shared.StateBox>
        </Shared.PanelSurface>
      ) : items.length === 0 ? (
        <Shared.PanelSurface>
          <Shared.StateBox>
            <FontAwesomeIcon icon={faWallet} aria-hidden="true" />
            <span>Nenhuma carteira ativa encontrada.</span>
          </Shared.StateBox>
        </Shared.PanelSurface>
      ) : (
        <W.MasterDetailLayout>
          <WalletCardGrid
            wallets={items}
            selectedWalletId={activeWallet?.id}
            onSelect={(id) => {
              dispatch(clearWalletActionError());
              setSelectedWalletId(id);
            }}
          />

          {activeWallet && (
            <W.WalletDetailColumn>
              <W.WalletHeroCard>
                <W.WalletCardHeader>
                  <div className="title-block">
                    <h3>
                      {activeWallet.nickname || activeWallet.name}
                      {activeWallet.isDefault && (
                        <W.DefaultBadge>Padrão</W.DefaultBadge>
                      )}
                    </h3>
                    <span>{WALLET_TYPE_LABELS[activeWallet.type]}</span>
                  </div>

                  <W.CardActionsRow>
                    {!activeWallet.isDefault && (
                      <Shared.SecondaryActionButton
                        type="button"
                        disabled={actionLoading}
                        onClick={() => void handleSetDefault(activeWallet.id)}
                      >
                        <FontAwesomeIcon icon={faStar} aria-hidden="true" />
                        Padrão
                      </Shared.SecondaryActionButton>
                    )}
                    <Shared.SecondaryActionButton
                      type="button"
                      onClick={() => {
                        dispatch(clearWalletActionError());
                        setAdjustingWallet(activeWallet);
                        setActivePanel("adjust");
                      }}
                    >
                      <FontAwesomeIcon
                        icon={faScaleBalanced}
                        aria-hidden="true"
                      />
                      Conciliar
                    </Shared.SecondaryActionButton>
                    <Shared.GhostIconButton
                      type="button"
                      aria-label={`Editar carteira ${activeWallet.name}`}
                      title="Editar carteira"
                      onClick={() => {
                        dispatch(clearWalletActionError());
                        setEditingWallet(activeWallet);
                        setActivePanel("form");
                      }}
                    >
                      <FontAwesomeIcon icon={faPenToSquare} aria-hidden="true" />
                    </Shared.GhostIconButton>
                    {!activeWallet.isDefault && (
                      <Shared.GhostIconButton
                        type="button"
                        $danger
                        aria-label={`Arquivar carteira ${activeWallet.name}`}
                        title="Arquivar carteira"
                        disabled={actionLoading}
                        onClick={() => setWalletToArchive(activeWallet)}
                      >
                        <FontAwesomeIcon
                          icon={faBoxArchive}
                          aria-hidden="true"
                        />
                      </Shared.GhostIconButton>
                    )}
                  </W.CardActionsRow>
                </W.WalletCardHeader>

                <W.HeroMetricsGrid>
                  <div className="metric">
                    <small>Saldo real</small>
                    <strong>{formatMoney(activeWallet.realBalance)}</strong>
                  </div>
                  <div className="metric">
                    <small>Livre</small>
                    <strong>{formatMoney(activeWallet.availableBalance)}</strong>
                  </div>
                  <div className="metric">
                    <small>Caixinhas</small>
                    <strong>{formatMoney(activeWallet.reservedBalance)}</strong>
                  </div>
                  <div className="metric">
                    <small>Previsto</small>
                    <strong>
                      {formatMoney(activeWallet.projectedBalance)}
                    </strong>
                  </div>
                </W.HeroMetricsGrid>
              </W.WalletHeroCard>

              <WalletReservesSection
                key={activeWallet.id}
                wallet={activeWallet}
                actionLoading={actionLoading}
                actionError={
                  activePanel === "none" && walletToArchive === null
                    ? actionError
                    : null
                }
                onDismissError={() => dispatch(clearWalletActionError())}
                onCreateReserve={handleCreateReserve}
                onUpdateReserve={handleUpdateReserve}
                onAllocate={handleAllocateReserve}
                onRedeem={handleRedeemReserve}
                onDeleteReserve={handleDeleteReserve}
              />
            </W.WalletDetailColumn>
          )}
        </W.MasterDetailLayout>
      )}
    </W.WalletsContainer>
  );
};

export default WalletsPage;
