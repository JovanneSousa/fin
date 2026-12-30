import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import PrivateRoute from "./PrivateRoutes";
import { lazy, Suspense, useEffect } from "react";
import Loader from "../components/Loader";
import DefaultLayout from "../Layouts/DefaultLayout";

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const AuthCallbackPage = lazy(() => import("../pages/AuthCallbackPage"));
const LogoutCallbackPage = lazy(() => import("../pages/LogoutCallbackPage"));
const MainPage = lazy(() => import("../pages/MainPage"));
const TransacaoPage = lazy(() => import("../pages/TransacaoPage"));
const CardsPage = lazy(() => import("../pages/CardsPage"));
const WalletsPage = lazy(() => import("../pages/WalletsPage"));
const CategoriaPage = lazy(() => import("../pages/CategoriaPage"));
const ReportsPage = lazy(() => import("../pages/ReportsPage"));
const PlanningPage = lazy(() => import("../pages/PlanningPage"));

const Rotas = () => {
  return (
    <Suspense fallback={<Loader />}>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/auth/callback" element={<AuthCallbackPage />} />
        <Route path="/auth/logout-callback" element={<LogoutCallbackPage />} />
        <Route element={<PrivateRoute />}>
          <Route element={<DefaultLayout />}>
            <Route path="/dashboard" element={<MainPage />}></Route>
            <Route path="/transacoes" element={<TransacaoPage />} />
            <Route path="/carteiras" element={<WalletsPage />} />
            <Route path="/cartoes" element={<CardsPage />} />
            <Route path="/categorias" element={<CategoriaPage />} />
            <Route path="/planejamento" element={<PlanningPage />} />
            <Route path="/relatorios" element={<ReportsPage />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Suspense>
  );
};

export default Rotas;
