import React, { createContext, useContext, useState, useEffect } from "react";
import { authService } from "../services/auth.service";
import { userService } from "../services/user.service";
import type { User } from "../types/user";

interface UserContextType {
  user: User | null;
  updateUser: (data: Partial<User>) => void;
  refreshProfile: () => Promise<void>;
  loading: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshProfile = async () => {
    try {
      setLoading(true);
      const profile = await userService.getProfile();
      setUser(profile);
    } catch (error) {
      console.error("Failed to fetch profile:", error);
      setUser(null);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authService.getToken()) {
      refreshProfile().catch(() => {});
    } else {
      setLoading(false);
    }
  }, []);

  const updateUser = (data: Partial<User>) => {
    setUser((prev) => (prev ? { ...prev, ...data } : prev));
  };

  return (
    <UserContext.Provider value={{ user, updateUser, refreshProfile, loading }}>
      {children}
    </UserContext.Provider>
  );
};

// oxlint-disable-next-line react/only-export-components
export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
};
