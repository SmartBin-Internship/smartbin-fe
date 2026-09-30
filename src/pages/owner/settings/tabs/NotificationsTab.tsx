import React from "react";
import { motion } from "framer-motion";
import { useSettingsForm } from "../hooks/useSettingsForm";
import { NotificationPrefsCard } from "../components/NotificationPrefsCard";
import { DashboardPrefsCard } from "../components/DashboardPrefsCard";

export const NotificationsTab: React.FC = () => {
  const settings = useSettingsForm();

  return (
    <motion.div
      className="grid grid-cols-1 gap-6 lg:grid-cols-2"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      <NotificationPrefsCard
        notifications={settings.notifications}
        onToggle={settings.toggleNotification}
      />
      <DashboardPrefsCard
        autoRefresh={settings.autoRefresh}
        refreshInterval={settings.refreshInterval}
        onToggleAutoRefresh={settings.toggleAutoRefresh}
        onRefreshIntervalChange={settings.onRefreshIntervalChange}
      />
    </motion.div>
  );
};
