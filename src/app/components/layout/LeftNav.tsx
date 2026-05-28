import { motion } from 'motion/react';
import {
  MessageSquare, Users, Phone, Settings, Bot, Sun, Moon, LogOut,
} from 'lucide-react';
import { useApp, AppView } from '../../context/AppContext';
import { getStatusColor } from '../../data/mockData';

const navItems: { view: AppView; icon: typeof MessageSquare; label: string; badge?: boolean }[] = [
  { view: 'chats', icon: MessageSquare, label: 'Chats', badge: true },
  { view: 'contacts', icon: Users, label: 'Contacts' },
  { view: 'calls', icon: Phone, label: 'Calls' },
  { view: 'ai', icon: Bot, label: 'AI Assistant' },
  { view: 'settings', icon: Settings, label: 'Settings' },
];

export function LeftNav() {
  const { activeView, setActiveView, currentUser, theme, toggleTheme, logout, chats } = useApp();

  const totalUnread = chats.reduce((sum, c) => sum + c.unreadCount, 0);

  return (
    <div className="w-16 h-full flex flex-col items-center py-4 bg-slate-900 dark:bg-slate-950 border-r border-slate-800 flex-shrink-0">
      {/* Logo */}
      <motion.div
        whileHover={{ scale: 1.05 }}
        className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-xl flex items-center justify-center mb-6 cursor-pointer flex-shrink-0"
      >
        <MessageSquare className="w-5 h-5 text-white" />
      </motion.div>

      {/* Nav Items */}
      <nav className="flex-1 flex flex-col items-center gap-1 w-full px-2">
        {navItems.map(({ view, icon: Icon, label, badge }) => {
          const isActive = activeView === view;
          const badgeCount = badge && view === 'chats' ? totalUnread : 0;

          return (
            <motion.button
              key={view}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveView(view)}
              title={label}
              className={`relative w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-200 ${
                isActive
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5" />
              {badgeCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-white flex items-center justify-center" style={{ fontSize: '9px', fontWeight: 700 }}>
                  {badgeCount > 9 ? '9+' : badgeCount}
                </span>
              )}
            </motion.button>
          );
        })}
      </nav>

      {/* Bottom Actions */}
      <div className="flex flex-col items-center gap-2 mt-auto">
        {/* Theme Toggle */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={toggleTheme}
          title={theme === 'light' ? 'Dark mode' : 'Light mode'}
          className="w-11 h-11 rounded-xl flex items-center justify-center text-slate-400 hover:bg-slate-800 hover:text-white transition-all duration-200"
        >
          {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
        </motion.button>

        {/* Logout */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={logout}
          title="Sign out"
          className="w-11 h-11 rounded-xl flex items-center justify-center text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-all duration-200"
        >
          <LogOut className="w-5 h-5" />
        </motion.button>

        {/* Avatar */}
        <div className="relative mt-1">
          {currentUser?.avatar ? (
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-9 h-9 rounded-xl object-cover ring-2 ring-purple-500/50"
            />
          ) : (
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white text-sm" style={{ fontWeight: 700 }}>
              {currentUser?.name?.[0]?.toUpperCase()}
            </div>
          )}
          <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-slate-900 ${getStatusColor('online')}`} />
        </div>
      </div>
    </div>
  );
}
