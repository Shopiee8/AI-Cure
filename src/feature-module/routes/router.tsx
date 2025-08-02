
import { Route, Routes } from "react-router";
import { authRoutes, publicRoutes } from "./router.link";
import AuthFeature from "../feathure-components/authFeature";
import Feature from "../feathure-components/feature";
import ProtectedFeature from "../feathure-components/protectedFeature";

const ALLRoutes: React.FC = () => {
  return (
    <>
      <Routes>
        {/* Public routes */}
        <Route element={<Feature />}>
          {publicRoutes.map((route, idx) => (
            <Route path={route.path} element={route.element} key={`public-${idx}`} />
          ))}
        </Route>

        {/* Auth routes (login, register, etc.) */}
        <Route element={<AuthFeature />}>
          {authRoutes.map((route, idx) => (
            <Route path={route.path} element={route.element} key={`auth-${idx}`} />
          ))}
        </Route>

        {/* Protected routes (require authentication) */}
        {/* <Route element={<ProtectedFeature />}>
          {protectedRoutes.map((route, idx) => (
            <Route path={route.path} element={route.element} key={`protected-${idx}`} />
          ))}
        </Route> */}
      </Routes>
    </>
  );
};

export default ALLRoutes;
