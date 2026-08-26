export type TicketStatus = "open" | "in_progress" | "resolved";

export interface Ticket {
  id: string;
  binId: string;
  location: string;
  issue: string;
  date: string;
  status: TicketStatus;
  lastUpdate: string;
}

export const mockTickets: Ticket[] = [
  {
    id: "MNT-9921",
    binId: "BIN-PP-7729",
    location: "Central Market, Phnom Penh",
    issue: "Sensor Malfunction",
    date: "Oct 26, 2025",
    status: "open",
    lastUpdate: "2h ago",
  },
  {
    id: "MNT-9818",
    binId: "BIN-SR-3201",
    location: "Pub Street Area, Siem Reap",
    issue: "Physical Damage",
    date: "Oct 25, 2025",
    status: "in_progress",
    lastUpdate: "5h ago",
  },
  {
    id: "MNT-9892",
    binId: "BIN-BTB-441",
    location: "Riverside Park, Battambang",
    issue: "Battery Exhaustion",
    date: "Oct 25, 2025",
    status: "resolved",
    lastUpdate: "1d ago",
  },
  {
    id: "MNT-9777",
    binId: "BIN-SHV-091",
    location: "Sihanoukville Port",
    issue: "Connectivity Loss",
    date: "Oct 24, 2025",
    status: "open",
    lastUpdate: "12h ago",
  },
];
