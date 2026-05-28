import { motion } from 'motion/react';
import { Phone, Video, PhoneIncoming, PhoneMissed, PhoneOutgoing, Clock } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatCallDuration, getStatusColor } from '../../data/mockData';

export function CallsPanel() {
  const { callLogs, users, initiateCall } = useApp();

  const getCallIcon = (direction: string, type: string) => {
    if (direction === 'missed') return <PhoneMissed className="w-4 h-4 text-red-500" />;
    if (direction === 'incoming') return <PhoneIncoming className="w-4 h-4 text-green-500" />;
    return <PhoneOutgoing className="w-4 h-4 text-blue-500" />;
  };

  const getCallLabel = (direction: string, type: string) => {
    if (direction === 'missed') return 'Missed';
    if (direction === 'incoming') return 'Incoming';
    return 'Outgoing';
  };

  const getCallColor = (direction: string) => {
    if (direction === 'missed') return 'text-red-600 dark:text-red-400';
    if (direction === 'incoming') return 'text-green-600 dark:text-green-400';
    return 'text-blue-600 dark:text-blue-400';
  };

  return (
    <div className="flex-1 flex flex-col bg-white dark:bg-slate-900">
      {/* Header */}
      <div className="px-6 pt-5 pb-3 border-b border-slate-200 dark:border-slate-800">
        <h2 className="text-slate-900 dark:text-white" style={{ fontWeight: 700 }}>Recent Calls</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Your call history</p>
      </div>

      {/* Call logs */}
      <div className="flex-1 overflow-y-auto">
        {callLogs.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-60 text-slate-400">
            <Phone className="w-12 h-12 mb-3 opacity-30" />
            <p>No recent calls</p>
          </div>
        ) : (
          callLogs.map((log, idx) => {
            const otherUserId = log.participantIds.find(id => id !== 'user-me') || '';
            const otherUser = users.find(u => u.id === otherUserId);
            if (!otherUser) return null;

            return (
              <motion.div
                key={log.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="flex items-center gap-4 px-6 py-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors border-b border-slate-100 dark:border-slate-800/50"
              >
                {/* Avatar */}
                <div className="relative flex-shrink-0">
                  {otherUser.avatar ? (
                    <img src={otherUser.avatar} alt={otherUser.name} className="w-12 h-12 rounded-xl object-cover" />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white" style={{ fontWeight: 700 }}>
                      {otherUser.name[0]}
                    </div>
                  )}
                  <div className={`absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full flex items-center justify-center border-2 border-white dark:border-slate-900 ${
                    log.direction === 'missed' ? 'bg-red-100 dark:bg-red-900/30' :
                    log.direction === 'incoming' ? 'bg-green-100 dark:bg-green-900/30' :
                    'bg-blue-100 dark:bg-blue-900/30'
                  }`}>
                    {log.type === 'video' ? (
                      <Video className={`w-3 h-3 ${getCallColor(log.direction)}`} />
                    ) : (
                      <Phone className={`w-3 h-3 ${getCallColor(log.direction)}`} />
                    )}
                  </div>
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-slate-900 dark:text-white text-sm" style={{ fontWeight: 600 }}>{otherUser.name}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    {getCallIcon(log.direction, log.type)}
                    <span className={`text-xs ${getCallColor(log.direction)}`} style={{ fontWeight: 500 }}>
                      {getCallLabel(log.direction, log.type)}
                    </span>
                    <span className="text-slate-400">·</span>
                    <span className="text-xs text-slate-400">
                      {new Date(log.startedAt).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}
                    </span>
                    {log.duration && (
                      <>
                        <span className="text-slate-400">·</span>
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400" />
                          <span className="text-xs text-slate-400">{formatCallDuration(log.duration)}</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Call back button */}
                <div className="flex gap-2">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => initiateCall(otherUser.id, 'audio')}
                    className="w-9 h-9 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center text-green-600 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50 transition-colors"
                    title="Audio call"
                  >
                    <Phone className="w-4 h-4" />
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => initiateCall(otherUser.id, 'video')}
                    className="w-9 h-9 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors"
                    title="Video call"
                  >
                    <Video className="w-4 h-4" />
                  </motion.button>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}
