export const mockBinDetails = {
  id: "BIN-PP-001",
  name: "Phnom Penh Central Market",
  status: "full" as const,
  fill: 96,
  battery: 88,
  lastUpdated: "4 minutes ago",
  location: "Central Market Area, Street 130, Phnom Penh",
  temperature: 24,
  humidity: 62,
  serial: "SB-PP-001-X9",
  installed: "Jan 15, 2024",
  firmware: "v2.4.1-rcn",
  model: "EcoSmart-XL (Solar)",
};

export const fillHistory = [
  { day: "Mon", value: 45 },
  { day: "Tue", value: 58 },
  { day: "Wed", value: 62 },
  { day: "Thu", value: 71 },
  { day: "Fri", value: 84 },
  { day: "Sat", value: 91 },
  { day: "Sun", value: 96 },
];

export const sensorReadings = [
  { time: "12:04:34", fill: 96, temp: 24, battery: 88, status: "CRITICAL" },
  { time: "11:52:12", fill: 94, temp: 23, battery: 88, status: "WARNING" },
  { time: "11:31:05", fill: 89, temp: 23, battery: 89, status: "WARNING" },
  { time: "11:12:41", fill: 85, temp: 22, battery: 89, status: "WARNING" },
];

export const alertHistory = [
  {
    date: "Nov 22, 2025",
    type: "FULL",
    issue: "Sensor calibration needed",
    by: "James T.",
  },
  {
    date: "Oct 18, 2025",
    type: "SYSTEM",
    issue: "Lid blockage detected",
    by: "Automatic Clear",
  },
  {
    date: "Sep 03, 2025",
    type: "INSTALL",
    issue: "Initial deployment & testing",
    by: "Admin Team",
  },
];
