import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRightArrowLeft,
  faCircleExclamation,
  faPlus,
  faRotateRight,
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
import SkeletonCustom from "../components/SkeletonCustom";
import WalletFormPanel from "../components/Wallets/WalletFormPanel";
import WalletTransferPanel from "../components/Wallets/WalletTransferPanel";
import WalletAdjustPanel from "../components/Wallets/WalletAdjustPanel";
import WalletsSummaryBar from "../components/Wallets/WalletsSummaryBar";
import WalletCardGrid from "../components/Wallets/WalletCardGrid";
import WalletReservesSection from "../components/Wallets/WalletReservesSection";
import * as Shared from "../components/Transacoes/Phase0Styles";
import * as W from "../components/Wallets/styles";

const WalletsPage = () => {
  const dispatch = useDispatch<AppDispatch>();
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
      closePanels();
    }
  };

  const handleUpdateWallet = async (
    id: string,
    payload: UpdateWalletPayload,
  ) => {
    const res = await dispatch(updateWallet({ id, payload }));
    if (updateWallet.fulfilled.match(res)) {
      closePanels();
    }
  };

  const handleTransfer = async (payload: TransferBetweenWalletsPayload) => {
    const res = await dispatch(transferBetweenWallets(payload));
    if (transferBetweenWallets.fulfilled.match(res)) {
      syncGlobalCash();
      closePanels();
    }
  };

  const handleAdjust = async (
    walletId: string,
    payload: AdjustWalletBalancePayload,
  ) => {
    const res = await dispatch(adjustWalletBalance({ id: walletId, payload }));
    if (adjustWalletBalance.fulfilled.match(res)) {
      syncGlobalCash();
      closePanels();
    }
  };

  const handleArchiveWallet = async (walletId: string) => {
    const res = await dispatch(archiveWallet(walletId));
    if (archiveWallet.fulfilled.match(res)) {
      syncGlobalCash();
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
      void refreshWallets();
      return true;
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
      void refreshWallets();
      return true;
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
      void refreshWallets();
      return true;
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
      void refreshWallets();
      return true;
    }
    return false;
  };

  const handleDeleteReserve = async (reserveId: string): Promise<boolean> => {
    if (!activeWallet) return false;
    const res = await dispatch(
      deleteWalletReserve({ walletId: activeWallet.id, reserveId }),
    );
    if (deleteWalletReserve.fulfilled.match(res)) {
      void refreshWallets();
      return true;
    }
    return false;
  };

  const isFailed = status === "failed" || Boolean(error);

  return (
    <W.WalletsContainer>
      <W.TopBar>
        <W.SectionTitle>Minhas Carteiras e Caixinhas</W.SectionTitle>
        {!isFailed && (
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
        )}
      </W.TopBar>

      {!isFailed && items.length > 0 && <WalletsSummaryBar wallets={items} />}

      {activePanel === "form" && (
        <WalletFormPanel
          key={editingWallet?.id ?? "new-wallet"}
          editingWallet={editingWallet}
          submitting={actionLoading}
          error={actionError}
          onCreate={handleCreateWallet}
          onUpdate={handleUpdateWallet}
          onClose={closePanels}
        />
      )}

      {activePanel === "transfer" && items.length >= 2 && (
        <WalletTransferPanel
          wallets={items}
          submitting={actionLoading}
          error={actionError}
          onSubmit={handleTransfer}
          onClose={closePanels}
        />
      )}

      {activePanel === "adjust" && adjustingWallet && (
        <WalletAdjustPanel
          key={adjustingWallet.id}
          wallet={adjustingWallet}
          submitting={actionLoading}
          error={actionError}
          onSubmit={handleAdjust}
          onClose={closePanels}
        />
      )}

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
        <>
          {actionError && activePanel === "none" && (
            <Shared.FormErrorBanner role="alert">
              {actionError}
            </Shared.FormErrorBanner>
          )}

          <WalletCardGrid
            wallets={items}
            selectedWalletId={activeWallet?.id}
            actionLoading={actionLoading}
            onSelect={setSelectedWalletId}
            onSetDefault={(id) => void dispatch(setDefaultWallet(id))}
            onAdjust={(wallet) => {
              dispatch(clearWalletActionError());
              setAdjustingWallet(wallet);
              setActivePanel("adjust");
            }}
            onEdit={(wallet) => {
              dispatch(clearWalletActionError());
              setEditingWallet(wallet);
              setActivePanel("form");
            }}
            onArchive={(id) => void handleArchiveWallet(id)}
          />

          {activeWallet && (
            <WalletReservesSection
              wallet={activeWallet}
              actionLoading={actionLoading}
              actionError={activePanel === "none" ? actionError : null}
              onCreateReserve={handleCreateReserve}
              onUpdateReserve={handleUpdateReserve}
              onAllocate={handleAllocateReserve}
              onRedeem={handleRedeemReserve}
              onDeleteReserve={handleDeleteReserve}
            />
          )}
        </>
      )}
    </W.WalletsContainer>
  );
};

export default WalletsPage;
