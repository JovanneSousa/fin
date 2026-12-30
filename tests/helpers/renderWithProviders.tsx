import type { PropsWithChildren, ReactElement } from "react";
import { configureStore, combineReducers } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { ThemeProvider } from "styled-components";
import { render, type RenderOptions } from "@testing-library/react";
import authReducer, {
  logout,
  syncRefreshedSession,
} from "../../src/Store/reducers/auth";
import categoriesReducer from "../../src/Store/reducers/categories";
import transactionsReducer from "../../src/Store/reducers/transactions";
import recurrencesReducer from "../../src/Store/reducers/recurrences";
import installmentsReducer from "../../src/Store/reducers/installments";
import cardsReducer from "../../src/Store/reducers/cards";
import walletsReducer from "../../src/Store/reducers/wallets";
import reportsReducer from "../../src/Store/reducers/reports";
import planningReducer from "../../src/Store/reducers/planning";
import usuariosReducer from "../../src/Store/reducers/user";
import themeReducer from "../../src/Store/reducers/theme";
import { authMiddleware } from "../../src/Store/middleware/authMiddleware";
import { configureAuthSessionCallbacks } from "../../src/Services/authRefresh";
import { lightTheme } from "../../src/styles/theme";
import FormNewProvider from "../../src/contexts/FormNew/FormNewProvider";
import { PrivacyProvider } from "../../src/contexts/Privacy/PrivacyProvider";
import { ToastProvider } from "../../src/contexts/Toast/ToastProvider";

const rootReducer = combineReducers({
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
});

export type TestRootState = ReturnType<typeof rootReducer>;

export const createTestStore = (preloadedState?: Partial<TestRootState>) => {
  const store = configureStore({
    reducer: rootReducer,
    preloadedState,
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

  return store;
};

export type TestStore = ReturnType<typeof createTestStore>;

interface ExtendedRenderOptions extends Omit<RenderOptions, "queries"> {
  preloadedState?: Partial<TestRootState>;
  store?: TestStore;
  route?: string;
}

export const renderWithProviders = (
  ui: ReactElement,
  {
    preloadedState,
    store = createTestStore(preloadedState),
    route = "/",
    ...renderOptions
  }: ExtendedRenderOptions = {},
) => {
  const Wrapper = ({ children }: PropsWithChildren) => (
    <Provider store={store}>
      <ThemeProvider theme={lightTheme}>
        <ToastProvider>
          <PrivacyProvider>
            <FormNewProvider>
              <MemoryRouter initialEntries={[route]}>{children}</MemoryRouter>
            </FormNewProvider>
          </PrivacyProvider>
        </ToastProvider>
      </ThemeProvider>
    </Provider>
  );

  return {
    store,
    ...render(ui, { wrapper: Wrapper, ...renderOptions }),
  };
};
