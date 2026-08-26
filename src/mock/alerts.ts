export type AlertType = "critical" | "warning" | "offline" | "info";

export interface AlertItem {
  id: string;
  binId: string;
  title: string;
  message: string;
  type: AlertType;
  time: string;
  isRead: boolean;
}

export const mockAlerts: AlertItem[] = [
  {
    id: "1",
    binId: "BIN-PP-7729",
    title: "Central Market, Phnom Penh",
    message: "Capacity reached 94%. Immediate collection required.",
    type: "critical",
    time: "12m ago",
    isRead: false,
  },
  {
    id: "2",
    binId: "BIN-KC-0088",
    title: "Kampong Cham Market",
    message: "Signal lost / Offline for more than 45 minutes.",
    type: "offline",
    time: "45m ago",
    isRead: false,
  },
  {
    id: "3",
    binId: "BIN-SR-9011",
    title: "Siem Reap Pub Street",
    message: "High fill rate detected (78%). Schedule collection soon.",
    type: "warning",
    time: "1h ago",
    isRead: true,
  },
  {
    id: "4",
    binId: "BIN-PP-1190",
    title: "Wat Phnom Area",
    message: "Battery level dropped to 55%.",
    type: "warning",
    time: "2h ago",
    isRead: true,
  },
];
