import React from 'react';
import { Search, User, Bell, Menu, Sun, Moon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../../contexts/UserContext';

interface OwnerNavbarProps {
  darkMode: boolean;
  toggleDarkMode: () => void;
  setSidebarOpen: (open: boolean) => void;
}

export const OwnerNavbar: React.FC<OwnerNavbarProps> = ({ 
  darkMode, 
  toggleDarkMode, 
  setSidebarOpen 
}) => {
  const navigate = useNavigate();
  const { user } = useUser(); 

  return (
    <header className="flex h-20 items-center justify-between border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111827] px-5 sm:px-8 transition-colors">
      <div className="flex items-center gap-4">
        <button 
          onClick={() => setSidebarOpen(true)}
          className="lg:hidden text-slate-600 dark:text-slate-300 bg-transparent border-none cursor-pointer"
        >
          <Menu className="h-6 w-6" />
        </button>
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 m-0 sm:text-xl">
          SmartBin
        </h2>
      </div>
      
      <div className="flex items-center gap-5 sm:gap-6">
        {/* Search */}
        <div className="relative hidden sm:block w-56 md:w-80">
          <Search className="absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search bins or alerts..."
            className="w-full rounded-full border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-[#1E293B] py-2.5 pl-10 pr-4 text-sm text-slate-700 dark:text-slate-200 outline-none focus:ring-1 focus:ring-emerald-600 placeholder:text-slate-400"
          />
        </div>

        {/* Dark Mode Toggle */}
        <button
          onClick={toggleDarkMode}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-[#1E293B] text-slate-600 dark:text-yellow-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
          title={darkMode ? 'Light Mode' : 'Dark Mode'}
        >
          {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>

        {/* Notification Bell */}
        <button className="relative flex h-10 w-10 items-center justify-center rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-700 dark:hover:text-white bg-transparent border-none cursor-pointer transition">
          <Bell className="h-5 w-5" />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500" />
        </button>

        {/* User Profile → Settings */}
        <div 
          onClick={() => navigate('/owner/settings')}
          className="flex items-center gap-3 border-l border-slate-200 dark:border-slate-700 pl-5 cursor-pointer hover:opacity-80 transition"
          title="Go to Settings"
        >
          {/* DYNAMIC AVATAR */}
          {user?.avatar_url ? (
            <img 
              src={user.avatar_url} 
              alt="Avatar" 
              className="h-10 w-10 rounded-full object-cover border border-slate-200 dark:border-slate-600"
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200">
              <User className="h-5 w-5" />
            </div>
          )}
          
          {/* DYNAMIC NAME & ROLE */}
          <div className="hidden text-left md:block">
            <p className="text-sm font-bold text-slate-900 dark:text-slate-100 m-0 leading-tight">
              {user?.name || 'User'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 m-0 leading-tight capitalize">
              {user?.role || 'Role'}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
};