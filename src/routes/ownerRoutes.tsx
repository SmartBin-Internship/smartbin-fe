import type { RouteObject } from "react-router-dom";
import { Navigate } from "react-router-dom";
import { OwnerLayout } from "../layouts/OwnerLayout";
import { ProtectedRoute } from "./ProtectedRoute";
import { DashboardPage } from "../pages/owner/dashboard/DashboardPage";
import { BinsPage } from "../pages/owner/bins/BinsPage";
import { MapPage } from "../pages/owner/map/MapPage";
import { BinDetailsPage } from "../pages/owner/bins/BinsDetailsPage";
import { SettingsPage } from "../pages/owner/settings/SettingsPage";
import { ProfileTab } from "../pages/owner/settings/tabs/ProfileTab";
import { NotificationsTab } from "../pages/owner/settings/tabs/NotificationsTab";
import { SecurityTab } from "../pages/owner/settings/tabs/SecurityTab";
import { AlertsPage } from "../pages/owner/alerts/AlertsPage";
import { CollectorsPage } from "../pages/owner/collectors/CollectorsPage";
import { MaintenancePage } from "../pages/owner/maintenance/MaintenancePage";

export const ownerRoutes: RouteObject[] = [
  {
    path: "/owner",
    element: (
      <ProtectedRoute>
        <OwnerLayout />
      </ProtectedRoute>
    ),
    children: [
      //Redirect to /owner
      {
        index: true,
        element: <Navigate to="dashboard" replace />,
      },
      {
        path: "dashboard",
        element: <DashboardPage />,
      },
      {
        path: "bins",
        element: <BinsPage />,
      },
      {
        path: "map",
        element: <MapPage />,
      },
      {
        path: "bins/:id",
        element: <BinDetailsPage />,
      },
      {
        path: "settings",
        element: <SettingsPage />,
        children: [
          // Redirect /owner/settings → /owner/settings/profile
          {
            index: true,
            element: <Navigate to="profile" replace />,
          },
          {
            path: "profile",
            element: <ProfileTab />,
          },
          {
            path: "notifications",
            element: <NotificationsTab />,
          },
          {
            path: "security",
            element: <SecurityTab />,
          },
        ],
      },
      {
        path: "alerts",
        element: <AlertsPage />,
      },
      {
        path: "collectors",
        element: <CollectorsPage />,
      },
      {
        path: "maintenance",
        element: <MaintenancePage />,
      },
    ],
  },
  //Catch-All for unknown owner path then It goes to login direct
  {
    path: "/owner/*",
    element: <Navigate to="/login" replace />,
  },
];
