import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import Rotas from "./routes";
import FormNewProvider from "./contexts/FormNew/FormNewProvider";
import { PrivacyProvider } from "./contexts/Privacy/PrivacyProvider";
import { ToastProvider } from "./contexts/Toast/ToastProvider";
import "react-loading-skeleton/dist/skeleton.css";
import { ThemeProvider } from "styled-components";
import { getStyledTheme } from "./styles/theme";
import { GlobalStyle } from "./styles/globalstyle";
import { type AppDispatch, type RootReducer } from "./Store";
import { getOidcUser, renewOidcTokenSingleFlight } from "./Services/oidcClient";
import { setOidcLoading, setOidcSession } from "./Store/reducers/auth";

function App() {
  const dispatch = useDispatch<AppDispatch>();
  const { dark, palette } = useSelector((state: RootReducer) => state.theme);

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [dark]);

  useEffect(() => {
    document.documentElement.dataset.palette = palette;
  }, [palette]);

  useEffect(() => {
    let active = true;

    const hydrateOidc = async () => {
      const existing = await getOidcUser();
      if (!active) return;

      if (existing && !existing.expired) {
        dispatch(
          setOidcSession({
            id: existing.profile.sub,
            name:
              existing.profile.name ||
              existing.profile.preferred_username ||
              existing.profile.email ||
              "Usuário",
          }),
        );
        return;
      }

      if (existing?.refresh_token) {
        const renewed = await renewOidcTokenSingleFlight();
        if (!active) return;

        if (renewed && !renewed.expired) {
          dispatch(
            setOidcSession({
              id: renewed.profile.sub,
              name:
                renewed.profile.name ||
                renewed.profile.preferred_username ||
                renewed.profile.email ||
                "Usuário",
            }),
          );
          return;
        }
      }

      dispatch(setOidcLoading(false));
    };

    void hydrateOidc();
    return () => {
      active = false;
    };
  }, [dispatch]);

  return (
    <ThemeProvider theme={getStyledTheme(dark, palette)}>
      <ToastProvider>
        <PrivacyProvider>
          <FormNewProvider>
            <GlobalStyle />
            <BrowserRouter>
              <Rotas />
            </BrowserRouter>
          </FormNewProvider>
        </PrivacyProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
