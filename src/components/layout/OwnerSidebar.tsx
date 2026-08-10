import React from 'react';
import {
  LayoutDashboard, Trash2, MapPin, Bell, Users,
  Wrench, Settings, LogOut, X,
} from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { authService } from '../../services/auth.service';
import logoImg from '../../assets/saat.jpg';

interface OwnerSidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/owner/dashboard' },
  { label: 'My Bins', icon: Trash2, path: '/owner/bins' },
  { label: 'Map', icon: MapPin, path: '/owner/map' },
  { label: 'Alerts', icon: Bell, path: '/owner/alerts' },
  { label: 'Staff', icon: Users, path: '/owner/staff' },
  { label: 'Maintenance Requests', icon: Wrench, path: '/owner/maintenance' },
  { label: 'Settings', icon: Settings, path: '/owner/settings' },
];

export const OwnerSidebar: React.FC<OwnerSidebarProps> = ({ sidebarOpen, setSidebarOpen }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    authService.logout();
    navigate('/login', { replace: true });
  };

  return (
    <>
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col justify-between border-r border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111827] p-5 transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="mb-8 flex items-center justify-between px-2 pt-1">
            <div className="flex items-center gap-3.5">
              <img src={logoImg} alt="SAAT" className="h-11 w-11 object-contain rounded-lg" />
              <div>
                <h1 className="text-xl font-bold text-emerald-700 dark:text-emerald-500 m-0">
                  SmartBin
                </h1>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400 m-0">
                  Owner Portal
                </p>
              </div>
            </div>

            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-slate-500 dark:text-slate-400 bg-transparent border-none cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3.5 rounded-xl px-4 py-3 text-sm font-semibold transition text-left ${
                      isActive
                        ? 'bg-emerald-700 dark:bg-emerald-600 text-white shadow-md shadow-emerald-700/20'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/70 hover:text-slate-900 dark:hover:text-white'
                    }`
                  }
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-3.5 rounded-xl px-4 py-3 text-sm font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20 border-none bg-transparent cursor-pointer transition"
        >
          <LogOut className="h-5 w-5" />
          Logout
        </button>
      </aside>
    </>
  );
};