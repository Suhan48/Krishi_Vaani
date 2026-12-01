import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Leaf, Cpu, Bell, Map, History,
  FileText, User, Settings, LogOut, Menu, X, ChevronDown, BarChart2
} from 'lucide-react';
import Logo from './Logo';
import { useApp } from '../context/AppContext';
import NotificationDropdown from './NotificationDropdown';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard',  path: '/dashboard' },
  { icon: Leaf,            label: 'My Farms',   path: '/farms' },
  { icon: Cpu,             label: 'Sensors',    path: '/sensors' },
  { icon: Bell,            label: 'Pest Alerts',path: '/alerts' },
  { icon: Map,             label: 'Farm Map',   path: '/map' },
  { icon: History,         label: 'History',    path: '/history' },
  { icon: BarChart2,       label: 'Analytics',  path: '/analytics' },
  { icon: FileText,        label: 'Reports',    path: '/reports' },
  { icon: User,            label: 'Profile',    path: '/profile' },
  { icon: Settings,        label: 'Settings',   path: '/settings' },
];

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, farms, selectedFarmId, setSelectedFarmId, unreadCount, setIsLoggedIn } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showNotif, setShowNotif] = useState(false);
  const [showFarmPicker, setShowFarmPicker] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const notifRef = useRef<HTMLDivElement>(null);

  const selectedFarm = farms.find(f => f.id === selectedFarmId);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotif(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleNav = (path: string) => {
    navigate(path);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-green-50 flex">
      {/* Sidebar overlay on mobile */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/40 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 h-full w-64 bg-green-900 z-40 flex flex-col
        transition-transform duration-300
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:flex
      `}>
        <div className="p-5 border-b border-green-800 flex items-center justify-between">
          <Logo size="sm" />
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-green-300 hover:text-white">
            <X size={22} />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map(({ icon: Icon, label, path }) => {
            const active = location.pathname === path;
            return (
              <button
                key={path}
                onClick={() => handleNav(path)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-colors text-sm font-medium
                  ${active
                    ? 'bg-green-700 text-white'
                    : 'text-green-200 hover:bg-green-800 hover:text-white'
                  }`}
              >
                <Icon size={18} />
                {label}
                {label === 'Pest Alerts' && unreadCount > 0 && (
                  <span className="ml-auto bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-green-800">
          <button
            onClick={() => { setIsLoggedIn(false); navigate('/'); }}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-green-300 hover:bg-green-800 hover:text-white transition-colors text-sm font-medium"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3 sticky top-0 z-20">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-green-700 p-1">
            <Menu size={24} />
          </button>

          {/* Farm selector */}
          <div className="relative">
            <button
              onClick={() => setShowFarmPicker(!showFarmPicker)}
              className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-xl px-3 py-2 text-sm font-semibold text-green-800 hover:bg-green-100 transition"
            >
              <Leaf size={16} className="text-green-600" />
              {selectedFarm?.name ?? 'Select Farm'}
              <ChevronDown size={15} />
            </button>
            {showFarmPicker && (
              <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-lg z-30 min-w-[180px]">
                {farms.map(f => (
                  <button
                    key={f.id}
                    onClick={() => { setSelectedFarmId(f.id); setShowFarmPicker(false); }}
                    className={`w-full text-left px-4 py-3 text-sm hover:bg-green-50 transition first:rounded-t-xl last:rounded-b-xl ${f.id === selectedFarmId ? 'font-bold text-green-800' : 'text-gray-700'}`}
                  >
                    {f.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="ml-auto flex items-center gap-3">
            {/* Notification bell */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setShowNotif(!showNotif)}
                className="relative p-2 text-green-700 hover:bg-green-50 rounded-xl transition"
              >
                <Bell size={22} />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full text-white text-[10px] flex items-center justify-center font-bold">
                    {unreadCount}
                  </span>
                )}
              </button>
              {showNotif && <NotificationDropdown onClose={() => setShowNotif(false)} />}
            </div>

            {/* Profile */}
            <button onClick={() => navigate('/profile')} className="flex items-center gap-2 hover:bg-green-50 rounded-xl px-2 py-1 transition">
              <div className="w-8 h-8 rounded-full bg-green-700 flex items-center justify-center text-white font-bold text-sm">
                {user.name.charAt(0)}
              </div>
              <span className="hidden sm:block text-sm font-semibold text-green-900">{user.name.split(' ')[0]}</span>
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 lg:p-6 overflow-y-auto pb-20 lg:pb-6">
          {children}
        </main>

        {/* Bottom Nav - Mobile only */}
        <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-20 flex">
          {[
            { icon: LayoutDashboard, label: 'Home',   path: '/dashboard' },
            { icon: Leaf,            label: 'Farms',  path: '/farms' },
            { icon: Bell,            label: 'Alerts', path: '/alerts' },
            { icon: Map,             label: 'Map',    path: '/map' },
            { icon: User,            label: 'Profile',path: '/profile' },
          ].map(({ icon: Icon, label, path }) => {
            const active = location.pathname === path;
            return (
              <button key={path} onClick={() => handleNav(path)}
                className={`flex-1 flex flex-col items-center py-2 text-xs font-medium transition
                  ${active ? 'text-green-700' : 'text-gray-400'}`}
              >
                <Icon size={22} />
                <span className="mt-0.5">{label}</span>
                {label === 'Alerts' && unreadCount > 0 && (
                  <span className="absolute mt-0 mb-4 ml-4 w-4 h-4 bg-red-500 rounded-full text-white text-[9px] flex items-center justify-center">{unreadCount}</span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};

export default Layout;
