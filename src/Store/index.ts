import { configureStore } from "@reduxjs/toolkit";
import authReducer, { logout, syncRefreshedSession } from "./reducers/auth";
import categoriesReducer from "./reducers/categories";
import transactionsReducer from "./reducers/transactions";
import usuariosReducer from "./reducers/user";
import themeReducer from "./reducers/theme";
import { authMiddleware } from "./middleware/authMiddleware";
import { configureAuthSessionCallbacks } from "../Services/authRefresh";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    categories: categoriesReducer,
    transactions: transactionsReducer,
    usuarios: usuariosReducer,
    theme: themeReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(authMiddleware),
});

configureAuthSessionCallbacks({
  onRefreshSuccess: (token) => {
    store.dispatch(syncRefreshedSession(token));
  },
  onAuthFailure: () => {
    if (store.getState().auth.isAuthenticated) {
      store.dispatch(logout());
    }
  },
});

export type RootReducer = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
