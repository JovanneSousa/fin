import { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootReducer } from "../Store";
import { fetchWallets } from "../Store/reducers/wallets";

export const useWallets = (autoFetch = true) => {
  const dispatch = useDispatch<AppDispatch>();
  const { items: wallets, status, error, actionLoading, actionError } =
    useSelector((state: RootReducer) => state.wallets);

  useEffect(() => {
    if (autoFetch && status === "idle") {
      void dispatch(fetchWallets());
    }
  }, [autoFetch, dispatch, status]);

  const defaultWallet = useMemo(
    () => wallets.find((w) => w.isDefault) ?? wallets[0] ?? null,
    [wallets],
  );

  return {
    wallets,
    defaultWallet,
    defaultWalletId: defaultWallet?.id ?? "",
    status,
    error,
    actionLoading,
    actionError,
    refreshWallets: () => dispatch(fetchWallets()),
  };
};

export default useWallets;
