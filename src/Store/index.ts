import { configureStore } from "@reduxjs/toolkit";
import authReducer, { logout, setOidcSession } from "./reducers/auth";
import categoriesReducer from "./reducers/categories";
import transactionsReducer from "./reducers/transactions";
import recurrencesReducer from "./reducers/recurrences";
import installmentsReducer from "./reducers/installments";
import cardsReducer from "./reducers/cards";
import walletsReducer from "./reducers/wallets";
import reportsReducer from "./reducers/reports";
import planningReducer from "./reducers/planning";
import usuariosReducer from "./reducers/user";
import themeReducer from "./reducers/theme";
import { userManager } from "../Services/oidcClient";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    categories: categoriesReducer,
    transactions: transactionsReducer,
    recurrences: recurrencesReducer,
    installments: installmentsReducer,
    cards: cardsReducer,
    wallets: walletsReducer,
    reports: reportsReducer,
    planning: planningReducer,
    usuarios: usuariosReducer,
    theme: themeReducer,
  },
});

userManager.events.addUserLoaded((user) => {
  store.dispatch(
    setOidcSession({
      id: user.profile.sub,
      name:
        user.profile.name ||
        user.profile.preferred_username ||
        user.profile.email ||
        "Usuário",
    }),
  );
});

userManager.events.addUserUnloaded(() => {
  if (store.getState().auth.isAuthenticated) {
    store.dispatch(logout());
  }
});

userManager.events.addSilentRenewError(() => {
  if (store.getState().auth.isAuthenticated) {
    store.dispatch(logout());
  }
});

export type RootReducer = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
