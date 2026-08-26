export const dashboardStats = {
  totalBins: 124,
  available: 84,
  warning: 22,
  full: 12,
  offline: 6,
};

export const needsAttention = [
  {
    id: "BIN-PP-001",
    name: "Phnom Penh Central Market",
    message: "Capacity reached 100%",
    type: "CRITICAL",
    time: "12m ago",
  },
  {
    id: "BIN-SR-014",
    name: "Siem Reap Pub Street",
    message: "Signal lost / Offline",
    type: "MAINTENANCE",
    time: "45m ago",
  },
  {
    id: "BIN-BB-006",
    name: "Battambang Riverside",
    message: "Critical: High Fill Rate",
    type: "CRITICAL",
    time: "1h ago",
  },
];

export const recentUpdates = [
  {
    id: 1,
    title: "Route Optimized",
    description: "Collection Zone PP-Central Complete",
    type: "success",
  },
  {
    id: 2,
    title: "Low Battery Alert",
    description: "Bin #BIN-KC-003 - KC Market (12%)",
    type: "warning",
  },
  {
    id: 3,
    title: "System Update",
    description: "Firmware v2.4 deployed to all units",
    type: "info",
  },
];
