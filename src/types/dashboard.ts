export interface DashboardStatistic {
  title: string;
  value: number;
  color: string;
}

export interface RecentAlert {
  id: number;
  title: string;
  level: "warning" | "critical";
  time: string;
}

export interface RecentActivity {
  id: number;
  title: string;
  time: string;
}
