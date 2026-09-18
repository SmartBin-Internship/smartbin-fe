import {
  createBrowserRouter,
  Navigate,
  type RouteObject,
} from "react-router-dom";
import { ownerRoutes } from "./ownerRoutes";
import { Login } from "../pages/auth/Login";
import { publicRoutes } from "./public_web_route";

const isOwnerDev = import.meta.env.VITE_LANDING === "owner";

const effectivePublicRoutes: RouteObject[] = isOwnerDev
  ? publicRoutes.map((route): RouteObject => {
      if (route.children) {
        return {
          ...route,
          children: route.children.filter((child) => child.path !== "/"),
        } as RouteObject;
      }
      return route;
    })
  : publicRoutes;

export const router = createBrowserRouter([
  ...effectivePublicRoutes,

  ...(isOwnerDev
    ? [{ path: "/", element: <Navigate to="/login" replace /> }]
    : []),

  { path: "/login", element: <Login /> },
  ...ownerRoutes,
]);
