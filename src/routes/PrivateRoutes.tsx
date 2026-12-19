import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Loader from "../components/Loader";
import useAuth from "../Hooks/useAuth";
import { loginRedirect } from "../Services/oidcClient";

const PrivateRoute = () => {
  const { isAuthenticated, isAuthLoading } = useAuth();
  const location = useLocation();

  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      const returnTo = `${location.pathname}${location.search}`;
      void loginRedirect(returnTo);
    }
  }, [isAuthLoading, isAuthenticated, location.pathname, location.search]);

  if (isAuthLoading || !isAuthenticated) {
    return <Loader />;
  }

  return <Outlet />;
};

export default PrivateRoute;
