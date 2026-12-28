import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRightArrowLeft,
  faBoxArchive,
  faCircleExclamation,
  faPen,
  faPlus,
  faRotateRight,
  faScaleBalanced,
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
  fetchWallets,
  redeemReserve,
  setDefaultWallet,
  transferBetweenWallets,
  updateWallet,
  type AdjustWalletBalancePayload,
  type CreateWalletPayload,
  type CreateWalletReservePayload,
  type TransferBetweenWalletsPayload,
  type UpdateWalletPayload,
  type WalletItem,
} from "../Store/reducers/wallets";
import {
  fetchBalanceSummary,
  fetchSaldoTotal,
  fetchTransactionsPeriod,
} from "../Store/reducers/transactions";
import { usePrivacy } from "../contexts/Privacy/usePrivacy";
import SkeletonCustom from "../components/SkeletonCustom";
import WalletFormPanel from "../components/Wallets/WalletFormPanel";
import { WALLET_TYPE_LABELS } from "../components/Wallets/constants";
import WalletTransferPanel from "../components/Wallets/WalletTransferPanel";
import WalletAdjustPanel from "../components/Wallets/WalletAdjustPanel";
import WalletReservesSection from "../components/Wallets/WalletReservesSection";
import * as Shared from "../components/Transacoes/Phase0Styles";
import * as W from "../components/Wallets/styles";

const WalletsPage = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { formatMoney } = usePrivacy();
  const { items, status, error, actionLoading, actionError } = useSelector(
    (state: RootReducer) => state.wallets,
  );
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

  useEffect(() => {
    if (status === "idle") {
      void dispatch(fetchWallets());
    }
  }, [dispatch, status]);

  const activeWallet =
    items.find((w) => w.id === selectedWalletId) ??
    items.find((w) => w.isDefault) ??
    items[0];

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

  const handleCreateReserve = async (payload: CreateWalletReservePayload) => {
    if (!activeWallet) return;
    const res = await dispatch(
      createWalletReserve({ walletId: activeWallet.id, payload }),
    );
    if (createWalletReserve.fulfilled.match(res)) {
      void dispatch(fetchWallets());
    }
  };

  const handleAllocateReserve = async (reserveId: string, amount: number) => {
    if (!activeWallet) return;
    const res = await dispatch(
      allocateReserve({ walletId: activeWallet.id, reserveId, amount }),
    );
    if (allocateReserve.fulfilled.match(res)) {
      void dispatch(fetchWallets());
    }
  };

  const handleRedeemReserve = async (reserveId: string, amount: number) => {
    if (!activeWallet) return;
    const res = await dispatch(
      redeemReserve({ walletId: activeWallet.id, reserveId, amount }),
    );
    if (redeemReserve.fulfilled.match(res)) {
      void dispatch(fetchWallets());
    }
  };

  const handleDeleteReserve = async (reserveId: string) => {
    if (!activeWallet) return;
    const res = await dispatch(
      deleteWalletReserve({ walletId: activeWallet.id, reserveId }),
    );
    if (deleteWalletReserve.fulfilled.match(res)) {
      void dispatch(fetchWallets());
    }
  };

  const totalReal = items.reduce((acc, w) => acc + w.realBalance, 0);
  const totalReserved = items.reduce((acc, w) => acc + w.reservedBalance, 0);
  const totalAvailable = items.reduce((acc, w) => acc + w.availableBalance, 0);
  const totalProjected = items.reduce((acc, w) => acc + w.projectedBalance, 0);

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

      {!isFailed && items.length > 0 && (
        <W.SummaryGrid>
          <W.SummaryCard>
            <span className="label">Saldo real total</span>
            <span className="value">{formatMoney(totalReal)}</span>
          </W.SummaryCard>
          <W.SummaryCard>
            <span className="label">Saldo livre</span>
            <span className="value">{formatMoney(totalAvailable)}</span>
          </W.SummaryCard>
          <W.SummaryCard>
            <span className="label">Reservado em caixinhas</span>
            <span className="value">{formatMoney(totalReserved)}</span>
          </W.SummaryCard>
          <W.SummaryCard>
            <span className="label">Saldo previsto</span>
            <span className="value">{formatMoney(totalProjected)}</span>
          </W.SummaryCard>
        </W.SummaryGrid>
      )}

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
              onClick={() => void dispatch(fetchWallets())}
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

          <W.WalletsGrid>
            {items.map((wallet) => (
              <W.WalletCard
                key={wallet.id}
                $selected={activeWallet?.id === wallet.id}
                onClick={() => setSelectedWalletId(wallet.id)}
              >
                <W.WalletCardHeader>
                  <div className="title-block">
                    <h3>
                      {wallet.nickname || wallet.name}
                      {wallet.isDefault && (
                        <W.DefaultBadge>Padrão</W.DefaultBadge>
                      )}
                    </h3>
                    <span>{WALLET_TYPE_LABELS[wallet.type]}</span>
                  </div>
                </W.WalletCardHeader>

                <W.BalanceBreakdown>
                  <div className="metric">
                    <small>Saldo real</small>
                    <strong>{formatMoney(wallet.realBalance)}</strong>
                  </div>
                  <div className="metric">
                    <small>Livre</small>
                    <strong>{formatMoney(wallet.availableBalance)}</strong>
                  </div>
                  <div className="metric">
                    <small>Caixinhas</small>
                    <strong>{formatMoney(wallet.reservedBalance)}</strong>
                  </div>
                  <div className="metric">
                    <small>Previsto</small>
                    <strong>{formatMoney(wallet.projectedBalance)}</strong>
                  </div>
                </W.BalanceBreakdown>

                <W.CardActionsRow onClick={(e) => e.stopPropagation()}>
                  {!wallet.isDefault && (
                    <Shared.SecondaryActionButton
                      type="button"
                      disabled={actionLoading}
                      onClick={() => void dispatch(setDefaultWallet(wallet.id))}
                    >
                      <FontAwesomeIcon icon={faStar} aria-hidden="true" />
                      Padrão
                    </Shared.SecondaryActionButton>
                  )}
                  <Shared.SecondaryActionButton
                    type="button"
                    onClick={() => {
                      dispatch(clearWalletActionError());
                      setAdjustingWallet(wallet);
                      setActivePanel("adjust");
                    }}
                  >
                    <FontAwesomeIcon
                      icon={faScaleBalanced}
                      aria-hidden="true"
                    />
                    Conciliar
                  </Shared.SecondaryActionButton>
                  <Shared.SecondaryActionButton
                    type="button"
                    aria-label={`Editar carteira ${wallet.name}`}
                    onClick={() => {
                      dispatch(clearWalletActionError());
                      setEditingWallet(wallet);
                      setActivePanel("form");
                    }}
                  >
                    <FontAwesomeIcon icon={faPen} aria-hidden="true" />
                  </Shared.SecondaryActionButton>
                  {!wallet.isDefault && (
                    <Shared.SecondaryActionButton
                      type="button"
                      aria-label={`Arquivar carteira ${wallet.name}`}
                      disabled={actionLoading}
                      onClick={async () => {
                        const res = await dispatch(archiveWallet(wallet.id));
                        if (archiveWallet.fulfilled.match(res)) {
                          syncGlobalCash();
                        }
                      }}
                    >
                      <FontAwesomeIcon icon={faBoxArchive} aria-hidden="true" />
                    </Shared.SecondaryActionButton>
                  )}
                </W.CardActionsRow>
              </W.WalletCard>
            ))}
          </W.WalletsGrid>

          {activeWallet && (
            <WalletReservesSection
              wallet={activeWallet}
              actionLoading={actionLoading}
              actionError={activePanel === "none" ? actionError : null}
              onCreateReserve={handleCreateReserve}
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
