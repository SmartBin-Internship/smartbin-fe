export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar_url?: string | null;
  phone?: string | null;
}

export interface LoginHistoryItem {
  id: string;
  userId: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  success: boolean;
  createdAt: string;
}
