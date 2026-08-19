import type { ReactNode } from 'react';
import { UserProvider } from './UserContext';
import { ThemeProvider } from './themeContext';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <UserProvider>
      <ThemeProvider>
        {children}
      </ThemeProvider>
    </UserProvider>
  );
}
