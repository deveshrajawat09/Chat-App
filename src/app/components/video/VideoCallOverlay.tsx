import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Phone, PhoneOff, Mic, MicOff, Video, VideoOff,
  Monitor, MonitorOff, Minimize2, Maximize2, Users,
  PhoneIncoming, X, Bot,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

// Incoming call notification
function IncomingCallModal() {
  const { callState, acceptCall, rejectCall } = useApp();
  const user = callState.remoteUser;

  return (
    <motion.div
      initial={{ opacity: 0, y: -100 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -100 }}
      className="fixed top-6 right-6 z-[100] bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 p-4 w-72"
    >
      <div className="flex items-center gap-3 mb-4">
        {user?.avatar ? (
          <img src={user.avatar} alt={user.name} className="w-12 h-12 rounded-xl object-cover" />
        ) : (
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white" style={{ fontWeight: 700 }}>
            {user?.name?.[0]}
          </div>
        )}
        <div>
          <p className="text-slate-900 dark:text-white" style={{ fontWeight: 700 }}>{user?.name}</p>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Incoming {callState.callType} call...
          </p>
        </div>
      </div>

      {/* Ringing animation */}
      <div className="flex items-center justify-center gap-1 mb-4">
        {[0, 1, 2, 3, 4].map(i => (
          <motion.div
            key={i}
            animate={{ scaleY: [1, 2, 1] }}
            transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.1 }}
            className="w-1 bg-purple-500 rounded-full"
            style={{ height: 8 }}
          />
        ))}
      </div>

      <div className="flex gap-3">
        <button
          onClick={rejectCall}
          className="flex-1 flex items-center justify-center gap-2 py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl transition-colors"
          style={{ fontWeight: 600 }}
        >
          <PhoneOff className="w-4 h-4" />
          Decline
        </button>
        <button
          onClick={acceptCall}
          className="flex-1 flex items-center justify-center gap-2 py-3 bg-green-500 hover:bg-green-600 text-white rounded-xl transition-colors"
          style={{ fontWeight: 600 }}
        >
          <Phone className="w-4 h-4" />
          Accept
        </button>
      </div>
    </motion.div>
  );
}

// Full call view
function ActiveCallView() {
  const { callState, endCall, toggleMute, toggleCamera, toggleScreenShare } = useApp();
  const [isMinimized, setIsMinimized] = useState(false);
  const user = callState.remoteUser;

  if (isMinimized) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="fixed bottom-6 right-6 z-[100] bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 p-3 w-60"
      >
        <div className="flex items-center gap-3 mb-3">
          {user?.avatar ? (
            <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-xl object-cover" />
          ) : (
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white" style={{ fontWeight: 700 }}>
              {user?.name?.[0]}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-white text-sm truncate" style={{ fontWeight: 600 }}>{user?.name}</p>
            <p className="text-green-400 text-xs">{formatDuration(callState.duration)}</p>
          </div>
          <button
            onClick={() => setIsMinimized(false)}
            className="text-slate-400 hover:text-white transition-colors"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
        <div className="flex gap-2">
          <button
            onClick={toggleMute}
            className={`flex-1 py-2 rounded-lg flex items-center justify-center transition-colors ${callState.isMuted ? 'bg-red-500/20 text-red-400' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}
          >
            {callState.isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>
          <button
            onClick={endCall}
            className="flex-1 py-2 bg-red-500 hover:bg-red-600 rounded-lg flex items-center justify-center text-white transition-colors"
          >
            <PhoneOff className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-slate-950 flex flex-col"
    >
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-950/50 via-slate-950 to-blue-950/50" />

      {/* Animated background blobs */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.2, 0.1] }}
          transition={{ duration: 4, repeat: Infinity }}
          className="absolute -top-20 -left-20 w-80 h-80 bg-purple-600 rounded-full blur-3xl"
        />
        <motion.div
          animate={{ scale: [1.2, 1, 1.2], opacity: [0.1, 0.15, 0.1] }}
          transition={{ duration: 5, repeat: Infinity }}
          className="absolute -bottom-20 -right-20 w-80 h-80 bg-blue-600 rounded-full blur-3xl"
        />
      </div>

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white/10 rounded-full px-3 py-1.5">
            {callState.callType === 'video' ? (
              <Video className="w-4 h-4 text-white" />
            ) : (
              <Phone className="w-4 h-4 text-white" />
            )}
            <span className="text-white text-sm" style={{ fontWeight: 500 }}>
              {callState.callType === 'video' ? 'Video' : 'Voice'} Call
            </span>
          </div>
          {callState.isScreenSharing && (
            <div className="flex items-center gap-2 bg-blue-500/20 rounded-full px-3 py-1.5 border border-blue-500/30">
              <Monitor className="w-4 h-4 text-blue-400" />
              <span className="text-blue-400 text-sm" style={{ fontWeight: 500 }}>Sharing screen</span>
            </div>
          )}
        </div>
        <button
          onClick={() => setIsMinimized(true)}
          className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
        >
          <Minimize2 className="w-4 h-4" />
        </button>
      </div>

      {/* Video Area */}
      <div className="flex-1 relative z-10 px-6">
        {callState.callType === 'video' && callState.status === 'connected' ? (
          <div className="h-full flex items-center justify-center">
            {/* Remote video (simulated) */}
            <div className="relative w-full max-w-3xl aspect-video bg-slate-800 rounded-3xl overflow-hidden shadow-2xl">
              {/* Simulated video background */}
              <div className="absolute inset-0 bg-gradient-to-br from-slate-700 to-slate-900 flex items-center justify-center">
                {user?.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-32 h-32 rounded-2xl object-cover opacity-60 blur-sm"
                  />
                ) : (
                  <div className="w-32 h-32 rounded-2xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white text-5xl opacity-60" style={{ fontWeight: 700 }}>
                    {user?.name?.[0]}
                  </div>
                )}
              </div>

              {/* Remote user avatar (center) */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                {user?.avatar ? (
                  <img src={user.avatar} alt={user.name} className="w-24 h-24 rounded-2xl object-cover ring-4 ring-white/20" />
                ) : (
                  <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white text-4xl ring-4 ring-white/20" style={{ fontWeight: 700 }}>
                    {user?.name?.[0]}
                  </div>
                )}
                <p className="text-white mt-3" style={{ fontWeight: 600 }}>{user?.name}</p>
              </div>

              {/* Local video (PiP) */}
              <div className="absolute bottom-4 right-4 w-32 aspect-video bg-slate-700 rounded-xl overflow-hidden border-2 border-white/20 shadow-xl">
                {callState.isCameraOn ? (
                  <div className="w-full h-full bg-gradient-to-br from-purple-800 to-blue-800 flex items-center justify-center">
                    <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white text-lg" style={{ fontWeight: 700 }}>
                      A
                    </div>
                  </div>
                ) : (
                  <div className="w-full h-full bg-slate-800 flex items-center justify-center">
                    <VideoOff className="w-6 h-6 text-slate-400" />
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center">
            {user?.avatar ? (
              <motion.img
                animate={{ scale: [1, 1.02, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                src={user.avatar}
                alt={user.name}
                className="w-32 h-32 rounded-3xl object-cover ring-8 ring-white/10 shadow-2xl mb-4"
              />
            ) : (
              <motion.div
                animate={{ scale: [1, 1.02, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-32 h-32 rounded-3xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white text-5xl ring-8 ring-white/10 shadow-2xl mb-4"
                style={{ fontWeight: 700 }}
              >
                {user?.name?.[0]}
              </motion.div>
            )}
            <h2 className="text-white text-2xl mb-2" style={{ fontWeight: 700 }}>{user?.name}</h2>
            <p className="text-slate-400">
              {callState.status === 'connecting' ? 'Connecting...' : 'Ringing...'}
            </p>
            {/* Ringing dots */}
            <div className="flex gap-2 mt-4">
              {[0, 1, 2].map(i => (
                <motion.div
                  key={i}
                  animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 1, repeat: Infinity, delay: i * 0.3 }}
                  className="w-2 h-2 bg-purple-400 rounded-full"
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Duration */}
      {callState.status === 'connected' && (
        <div className="relative z-10 text-center py-2">
          <span className="text-slate-400 text-sm">
            {formatDuration(callState.duration)}
          </span>
        </div>
      )}

      {/* Controls */}
      <div className="relative z-10 flex items-center justify-center gap-4 px-6 py-8">
        {/* Mute */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={toggleMute}
          className={`flex flex-col items-center gap-2 group`}
        >
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-colors ${
            callState.isMuted ? 'bg-red-500' : 'bg-white/10 hover:bg-white/20'
          }`}>
            {callState.isMuted ? (
              <MicOff className="w-6 h-6 text-white" />
            ) : (
              <Mic className="w-6 h-6 text-white" />
            )}
          </div>
          <span className="text-slate-400 text-xs">{callState.isMuted ? 'Unmute' : 'Mute'}</span>
        </motion.button>

        {/* Camera */}
        {callState.callType === 'video' && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleCamera}
            className="flex flex-col items-center gap-2"
          >
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-colors ${
              !callState.isCameraOn ? 'bg-red-500' : 'bg-white/10 hover:bg-white/20'
            }`}>
              {callState.isCameraOn ? (
                <Video className="w-6 h-6 text-white" />
              ) : (
                <VideoOff className="w-6 h-6 text-white" />
              )}
            </div>
            <span className="text-slate-400 text-xs">{callState.isCameraOn ? 'Camera off' : 'Camera on'}</span>
          </motion.button>
        )}

        {/* Screen Share */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={toggleScreenShare}
          className="flex flex-col items-center gap-2"
        >
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-colors ${
            callState.isScreenSharing ? 'bg-blue-500' : 'bg-white/10 hover:bg-white/20'
          }`}>
            {callState.isScreenSharing ? (
              <MonitorOff className="w-6 h-6 text-white" />
            ) : (
              <Monitor className="w-6 h-6 text-white" />
            )}
          </div>
          <span className="text-slate-400 text-xs">{callState.isScreenSharing ? 'Stop share' : 'Share screen'}</span>
        </motion.button>

        {/* End Call */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={endCall}
          className="flex flex-col items-center gap-2"
        >
          <div className="w-16 h-16 rounded-2xl bg-red-500 hover:bg-red-600 flex items-center justify-center transition-colors shadow-lg shadow-red-500/30">
            <PhoneOff className="w-7 h-7 text-white" />
          </div>
          <span className="text-slate-400 text-xs">End call</span>
        </motion.button>
      </div>
    </motion.div>
  );
}

export function VideoCallOverlay() {
  const { callState } = useApp();

  return (
    <AnimatePresence>
      {callState.isActive && callState.isIncoming && (
        <IncomingCallModal key="incoming" />
      )}
      {callState.isActive && !callState.isIncoming && (
        <ActiveCallView key="active" />
      )}
    </AnimatePresence>
  );
}
