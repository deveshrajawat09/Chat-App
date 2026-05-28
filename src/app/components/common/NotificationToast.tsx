import { AnimatePresence, motion } from 'motion/react';
import { X, CheckCircle, Info, AlertTriangle } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function NotificationToast() {
  const { notifications, dismissNotification } = useApp();

  return (
    <div className="fixed top-4 right-4 z-[200] flex flex-col gap-2 pointer-events-none">
      <AnimatePresence>
        {notifications.map(n => (
          <motion.div
            key={n.id}
            initial={{ opacity: 0, x: 100, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 100, scale: 0.9 }}
            className={`flex items-center gap-3 px-4 py-3 rounded-2xl shadow-2xl border pointer-events-auto max-w-xs ${
              n.type === 'success'
                ? 'bg-green-50 dark:bg-green-950/80 border-green-200 dark:border-green-800 text-green-800 dark:text-green-200'
                : n.type === 'warning'
                ? 'bg-yellow-50 dark:bg-yellow-950/80 border-yellow-200 dark:border-yellow-800 text-yellow-800 dark:text-yellow-200'
                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200'
            }`}
          >
            {n.type === 'success' && <CheckCircle className="w-4 h-4 flex-shrink-0 text-green-600 dark:text-green-400" />}
            {n.type === 'info' && <Info className="w-4 h-4 flex-shrink-0 text-blue-600 dark:text-blue-400" />}
            {n.type === 'warning' && <AlertTriangle className="w-4 h-4 flex-shrink-0 text-yellow-600 dark:text-yellow-400" />}
            <p className="text-sm flex-1" style={{ fontWeight: 500 }}>{n.message}</p>
            <button
              onClick={() => dismissNotification(n.id)}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors flex-shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
