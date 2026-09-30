import React, { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { OwnerSidebar } from "../components/layout/OwnerSidebar";
import { OwnerNavbar } from "../components/layout/OwnerNavbar";
import { useTheme } from "../contexts/themeContext";
import { websocketService } from "../services/websocket.service";
import { getAuthToken } from "../utils/auth";

export const OwnerLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const darkMode = theme === "dark";

  useEffect(() => {
    if (!getAuthToken()) return;

    websocketService.connect();
    return () => websocketService.disconnect();
  }, []);

  useEffect(() => {
    const onMaintenanceSocket = () => {
      window.dispatchEvent(new Event("maintenance-updated"));
      // Alerts page + navbar listen for this
      window.dispatchEvent(new Event("alerts-updated"));
    };

    // Bin telemetry — pages listen for "bin-updated"
    const offBin = websocketService.on("bin:updated", (payload) => {
      window.dispatchEvent(new CustomEvent("bin-updated", { detail: payload }));
    });

    // Alert payloads
    const offAlertCreated = websocketService.on("alert:created", () => {
      window.dispatchEvent(new Event("alerts-updated"));
    });

    const offAlertUpdated = websocketService.on("alert:updated", () => {
      window.dispatchEvent(new Event("alerts-updated"));
    });

    const offAlertsUpdated = websocketService.on("alerts-updated", () => {
      window.dispatchEvent(new Event("alerts-updated"));
    });

    // BE may emit hyphen or colon — subscribe to both
    const offMaintHyphen = websocketService.on(
      "maintenance-updated",
      onMaintenanceSocket,
    );
    const offMaintColon = websocketService.on(
      "maintenance:updated",
      onMaintenanceSocket,
    );

    return () => {
      offBin();
      offAlertCreated();
      offAlertUpdated();
      offAlertsUpdated();
      offMaintHyphen();
      offMaintColon();
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex h-screen w-full overflow-hidden bg-slate-100 font-sans text-left dark:bg-[#0F172A]">
        <OwnerSidebar
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <OwnerNavbar
            darkMode={darkMode}
            toggleDarkMode={toggleTheme}
            setSidebarOpen={setSidebarOpen}
          />

          <main className="flex min-h-0 flex-1 flex-col overflow-y-auto bg-slate-100 p-4 transition-colors sm:p-6 lg:p-8 dark:bg-[#0F172A]">
            <Outlet />
          </main>
        </div>
      </div>
    </MotionConfig>
  );
};
