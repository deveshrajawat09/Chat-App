import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Plus, Filter, Pin, VolumeX, Users, Bot, X, Link2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  Chat, getChatDisplayName, getChatAvatar, getOtherParticipant,
  getStatusColor, formatMessageTime,
} from '../../data/mockData';
import { OTPConnectModal } from '../common/OTPConnectModal';

export function ChatListPanel() {
  const { chats, messages, users, currentUser, activeChatId, setActiveChatId, searchQuery, setSearchQuery, addNotification } = useApp();
  const [filter, setFilter] = useState<'all' | 'unread' | 'groups'>('all');
  const [showNewChat, setShowNewChat] = useState(false);
  const [showOTP, setShowOTP] = useState(false);

  const filteredChats = chats
    .filter(chat => {
      const name = getChatDisplayName(chat, 'user-me', users);
      const lastMsg = chat.lastMessage?.content || '';
      const matchesSearch = name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lastMsg.toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;
      if (filter === 'unread') return chat.unreadCount > 0;
      if (filter === 'groups') return chat.type === 'group';
      return true;
    })
    .sort((a, b) => {
      // Pinned first
      if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
      // Then by last message time
      const aTime = a.lastMessage?.timestamp?.getTime() || 0;
      const bTime = b.lastMessage?.timestamp?.getTime() || 0;
      return bTime - aTime;
    });

  const getLastMessagePreview = (chat: Chat) => {
    const msg = chat.lastMessage;
    if (!msg) return 'No messages yet';
    const isMe = msg.senderId === 'user-me';
    const sender = isMe ? 'You' : getUserName(msg.senderId);
    
    let content = msg.content;
    if (msg.type === 'image') content = '📷 Photo';
    else if (msg.type === 'file') content = `📎 ${msg.fileName || 'File'}`;
    else if (msg.type === 'voice') content = '🎙️ Voice message';
    
    if (chat.type === 'group') return `${sender}: ${content}`;
    return isMe ? `You: ${content}` : content;
  };

  const getUserName = (id: string) => {
    return users.find(u => u.id === id)?.name?.split(' ')[0] || 'Unknown';
  };

  const getChatStatusColor = (chat: Chat): string => {
    if (chat.type === 'group') return 'bg-purple-500';
    const other = getOtherParticipant(chat, 'user-me', users);
    return other ? getStatusColor(other.status) : 'bg-gray-400';
  };

  return (
    <div className="w-80 h-full flex flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex-shrink-0">
      {/* Header */}
      <div className="px-4 pt-5 pb-3">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-slate-900 dark:text-white" style={{ fontWeight: 700 }}>Messages</h2>
          <div className="flex items-center gap-1">
            {/* OTP Connect Button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowOTP(true)}
              title="Connect with code"
              className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-purple-100 dark:hover:bg-purple-900/40 hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
            >
              <Link2 className="w-4 h-4" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowNewChat(true)}
              className="w-8 h-8 rounded-lg bg-purple-600 flex items-center justify-center text-white hover:bg-purple-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
            </motion.button>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search messages..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full bg-slate-100 dark:bg-slate-800 border-0 rounded-xl pl-9 pr-9 py-2.5 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500/30 text-sm transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="flex gap-2 mt-3">
          {(['all', 'unread', 'groups'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-lg text-xs transition-all duration-200 ${
                filter === f
                  ? 'bg-purple-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
              style={{ fontWeight: 500 }}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
              {f === 'unread' && chats.reduce((s, c) => s + c.unreadCount, 0) > 0 && (
                <span className={`ml-1 ${filter === f ? 'text-white' : 'text-purple-500'}`}>
                  ({chats.reduce((s, c) => s + c.unreadCount, 0)})
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        <AnimatePresence>
          {filteredChats.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center h-40 text-slate-400"
            >
              <Search className="w-8 h-8 mb-2 opacity-50" />
              <p className="text-sm">No conversations found</p>
            </motion.div>
          ) : (
            filteredChats.map((chat, idx) => {
              const isActive = activeChatId === chat.id;
              const avatar = getChatAvatar(chat, 'user-me', users);
              const name = getChatDisplayName(chat, 'user-me', users);
              const isAI = chat.participantIds.includes('ai-assistant');

              return (
                <motion.button
                  key={chat.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.03 }}
                  onClick={() => setActiveChatId(chat.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3.5 text-left transition-all duration-150 relative ${
                    isActive
                      ? 'bg-purple-50 dark:bg-purple-950/30'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  {/* Active indicator */}
                  {isActive && (
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-purple-600 rounded-r-full" />
                  )}

                  {/* Avatar */}
                  <div className="relative flex-shrink-0">
                    {isAI ? (
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 via-blue-500 to-cyan-500 flex items-center justify-center">
                        <Bot className="w-6 h-6 text-white" />
                      </div>
                    ) : chat.type === 'group' ? (
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-400 to-pink-500 flex items-center justify-center">
                        <Users className="w-6 h-6 text-white" />
                      </div>
                    ) : avatar ? (
                      <img
                        src={avatar}
                        alt={name}
                        className="w-12 h-12 rounded-2xl object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white" style={{ fontWeight: 700 }}>
                        {name[0]?.toUpperCase()}
                      </div>
                    )}
                    {/* Status dot */}
                    <span className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-slate-900 ${
                      isAI ? 'bg-green-500' : getChatStatusColor(chat)
                    }`} />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <div className="flex items-center gap-1.5 min-w-0">
                        {chat.isPinned && <Pin className="w-3 h-3 text-slate-400 flex-shrink-0" />}
                        <span className={`truncate text-sm ${
                          isActive
                            ? 'text-purple-700 dark:text-purple-300'
                            : 'text-slate-900 dark:text-white'
                        }`} style={{ fontWeight: chat.unreadCount > 0 ? 700 : 500 }}>
                          {name}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0 ml-2">
                        {chat.isMuted && <VolumeX className="w-3 h-3 text-slate-400" />}
                        <span className="text-xs text-slate-400">
                          {chat.lastMessage ? formatMessageTime(new Date(chat.lastMessage.timestamp)) : ''}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate flex-1 pr-2" style={{ fontWeight: chat.unreadCount > 0 ? 600 : 400 }}>
                        {getLastMessagePreview(chat)}
                      </p>
                      {chat.unreadCount > 0 && (
                        <span className="flex-shrink-0 min-w-[20px] h-5 bg-purple-600 rounded-full text-white flex items-center justify-center px-1.5" style={{ fontSize: '10px', fontWeight: 700 }}>
                          {chat.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </motion.button>
              );
            })
          )}
        </AnimatePresence>
      </div>

      {/* OTP Connect Modal */}
      <AnimatePresence>
        {showOTP && <OTPConnectModal onClose={() => setShowOTP(false)} />}
      </AnimatePresence>

      {/* New Chat Modal */}
      <AnimatePresence>
        {showNewChat && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
            onClick={() => setShowNewChat(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="bg-white dark:bg-slate-900 rounded-2xl p-6 w-80 shadow-2xl"
            >
              <h3 className="text-slate-900 dark:text-white mb-4" style={{ fontWeight: 700 }}>Start New Chat</h3>
              <div className="space-y-2">
                {users.filter(u => u.id !== 'user-me').map(user => (
                  <button
                    key={user.id}
                    onClick={() => {
                      setShowNewChat(false);
                      // Find or create chat with this user
                      const existingChat = chats.find(c =>
                        c.type === 'private' && c.participantIds.includes(user.id)
                      );
                      if (existingChat) setActiveChatId(existingChat.id);
                      else addNotification('Opening chat...', 'info');
                    }}
                    className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-left"
                  >
                    {user.avatar ? (
                      <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-xl object-cover" />
                    ) : (
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white text-sm" style={{ fontWeight: 700 }}>
                        {user.name[0]}
                      </div>
                    )}
                    <div>
                      <p className="text-slate-900 dark:text-white text-sm" style={{ fontWeight: 600 }}>{user.name}</p>
                      <p className={`text-xs ${getStatusColor(user.status).replace('bg-', 'text-').replace('-500', '-600').replace('-400', '-500')}`}>
                        {user.status}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
