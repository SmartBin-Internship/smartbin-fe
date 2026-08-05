import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useTheme } from '../contexts/themeContext'; 
import { OwnerSidebar } from '../components/layout/OwnerSidebar';
import { OwnerNavbar } from '../components/layout/OwnerNavbar';

export const OwnerLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <div className={`flex h-screen w-full font-sans text-left overflow-hidden transition-colors ${
      isDark ? 'bg-[#0F172A]' : 'bg-slate-100'
    }`}>
      <OwnerSidebar 
        sidebarOpen={sidebarOpen} 
        setSidebarOpen={setSidebarOpen} 
      />

      <div className="flex flex-1 flex-col overflow-hidden">
        <OwnerNavbar 
          darkMode={isDark}       
          toggleDarkMode={toggleTheme} 
          setSidebarOpen={setSidebarOpen}
        />

        <main className={`flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 transition-colors ${
          isDark ? 'bg-[#0F172A]' : 'bg-slate-100'
        }`}>
          <Outlet />
        </main>
      </div>
    </div>
  );
};
