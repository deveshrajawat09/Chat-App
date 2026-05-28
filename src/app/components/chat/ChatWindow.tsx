import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Phone, Video, Search, MoreVertical, Smile, Paperclip,
  Send, Mic, MicOff, X, Bot, Users, Pin, VolumeX, Info,
  Image as ImageIcon, FileText, StopCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  getChatDisplayName, getChatAvatar, getOtherParticipant,
  getStatusColor, getStatusText, Chat, Message,
} from '../../data/mockData';
import { MessageBubble } from './MessageBubble';
import { EmojiPickerPanel } from './EmojiPickerPanel';

function groupMessagesByDate(messages: Message[]) {
  const groups: { date: string; messages: Message[] }[] = [];
  messages.forEach(msg => {
    const d = new Date(msg.timestamp);
    const dateStr = d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
    const existing = groups.find(g => g.date === dateStr);
    if (existing) existing.messages.push(msg);
    else groups.push({ date: dateStr, messages: [msg] });
  });
  return groups;
}

export function ChatWindow() {
  const {
    activeChatId, chats, messages, users, currentUser,
    sendMessage, initiateCall, typingUsers, addNotification,
  } = useApp();
  const [input, setInput] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const [showAttach, setShowAttach] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordTime, setRecordTime] = useState(0);
  const [showInfo, setShowInfo] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const recordTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const chat = chats.find(c => c.id === activeChatId);
  const chatMessages = messages.filter(m => m.chatId === activeChatId);
  const messageGroups = groupMessagesByDate(chatMessages);
  const typingInChat = typingUsers[activeChatId || ''] || [];
  const isAI = chat?.participantIds.includes('ai-assistant');
  const isGroup = chat?.type === 'group';

  const otherUser = chat && !isGroup
    ? getOtherParticipant(chat, 'user-me', users)
    : null;
  const chatName = chat ? getChatDisplayName(chat, 'user-me', users) : '';
  const chatAvatar = chat ? getChatAvatar(chat, 'user-me', users) : '';

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages.length, typingInChat.length]);

  const handleSend = () => {
    if (!input.trim() || !activeChatId) return;
    sendMessage(input.trim());
    setInput('');
    setShowEmoji(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleEmojiSelect = (emoji: string) => {
    setInput(prev => prev + emoji);
    inputRef.current?.focus();
  };

  const toggleRecording = () => {
    if (isRecording) {
      // Stop & send voice message
      if (recordTimerRef.current) clearInterval(recordTimerRef.current);
      sendMessage('Voice message', 'voice');
      setIsRecording(false);
      setRecordTime(0);
      addNotification('Voice message sent!', 'success');
    } else {
      setIsRecording(true);
      setRecordTime(0);
      recordTimerRef.current = setInterval(() => {
        setRecordTime(prev => prev + 1);
      }, 1000);
    }
  };

  const handleFileAttach = (type: 'image' | 'file') => {
    setShowAttach(false);
    if (type === 'image') {
      sendMessage('Shared an image', 'image');
      addNotification('Image shared!', 'success');
    } else {
      sendMessage('document.pdf', 'file');
      addNotification('File shared!', 'success');
    }
  };

  if (!chat) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-900">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center max-w-sm"
        >
          <div className="w-24 h-24 bg-gradient-to-br from-purple-100 to-blue-100 dark:from-purple-900/20 dark:to-blue-900/20 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <Bot className="w-12 h-12 text-purple-500" />
          </div>
          <h3 className="text-slate-900 dark:text-white mb-2" style={{ fontWeight: 700 }}>Welcome to Nexus Chat</h3>
          <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
            Select a conversation from the sidebar to start messaging, or start a new chat with someone.
          </p>
          <div className="mt-6 flex flex-wrap gap-2 justify-center">
            {['Real-time messaging', 'HD Video calls', 'AI Assistant', 'File sharing'].map(f => (
              <span key={f} className="px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-full text-xs" style={{ fontWeight: 500 }}>
                {f}
              </span>
            ))}
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex overflow-hidden bg-slate-50 dark:bg-slate-900">
      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-3 flex items-center gap-3 flex-shrink-0 shadow-sm">
          {/* Avatar */}
          <div className="relative flex-shrink-0">
            {isAI ? (
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                <Bot className="w-5 h-5 text-white" />
              </div>
            ) : isGroup ? (
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-400 to-pink-500 flex items-center justify-center">
                <Users className="w-5 h-5 text-white" />
              </div>
            ) : chatAvatar ? (
              <img src={chatAvatar} alt={chatName} className="w-10 h-10 rounded-xl object-cover" />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white" style={{ fontWeight: 700 }}>
                {chatName[0]}
              </div>
            )}
            <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white dark:border-slate-900 ${
              isAI ? 'bg-green-500' : isGroup ? 'bg-green-500' : getStatusColor(otherUser?.status || 'offline')
            }`} />
          </div>

          {/* Name & status */}
          <div className="flex-1 min-w-0">
            <h3 className="text-slate-900 dark:text-white text-sm truncate" style={{ fontWeight: 700 }}>
              {chatName}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {typingInChat.length > 0
                ? `${users.find(u => u.id === typingInChat[0])?.name?.split(' ')[0]} is typing...`
                : isAI
                ? 'AI Assistant · Always active'
                : isGroup
                ? `${chat.participantIds.length} members`
                : otherUser
                ? getStatusText(otherUser.status)
                : ''}
            </p>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1">
            {!isAI && (
              <>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => otherUser && initiateCall(otherUser.id, 'audio')}
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                  title="Audio call"
                >
                  <Phone className="w-4.5 h-4.5" />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => otherUser && initiateCall(otherUser.id, 'video')}
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                  title="Video call"
                >
                  <Video className="w-4.5 h-4.5" />
                </motion.button>
              </>
            )}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowInfo(!showInfo)}
              className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
                showInfo
                  ? 'bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400'
                  : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
              title="Chat info"
            >
              <Info className="w-4.5 h-4.5" />
            </motion.button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 scrollbar-thin">
          {/* Background pattern */}
          <div className="absolute inset-0 opacity-[0.015] dark:opacity-[0.05] pointer-events-none"
            style={{ backgroundImage: 'radial-gradient(circle, #7c3aed 1px, transparent 1px)', backgroundSize: '24px 24px' }}
          />

          {messageGroups.map(group => (
            <div key={group.date}>
              {/* Date separator */}
              <div className="flex items-center gap-3 my-4">
                <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
                <span className="text-xs text-slate-400 px-3 py-1 bg-white dark:bg-slate-800 rounded-full border border-slate-200 dark:border-slate-700 flex-shrink-0" style={{ fontWeight: 500 }}>
                  {group.date}
                </span>
                <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
              </div>

              {/* Messages */}
              <div className="space-y-1">
                {group.messages.map((msg, i) => {
                  const isMe = msg.senderId === 'user-me';
                  const sender = users.find(u => u.id === msg.senderId);
                  const prevMsg = i > 0 ? group.messages[i - 1] : null;
                  const showAvatar = !prevMsg || prevMsg.senderId !== msg.senderId;
                  return (
                    <MessageBubble
                      key={msg.id}
                      message={msg}
                      sender={isMe ? (currentUser || undefined) : sender}
                      isMe={isMe}
                      showAvatar={showAvatar}
                      isGroup={isGroup}
                    />
                  );
                })}
              </div>
            </div>
          ))}

          {/* Typing Indicator */}
          <AnimatePresence>
            {typingInChat.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="flex items-end gap-2"
              >
                {users.find(u => u.id === typingInChat[0])?.avatar ? (
                  <img
                    src={users.find(u => u.id === typingInChat[0])?.avatar}
                    alt=""
                    className="w-8 h-8 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white text-xs" style={{ fontWeight: 700 }}>
                    {users.find(u => u.id === typingInChat[0])?.name?.[0]}
                  </div>
                )}
                <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
                  <div className="flex items-center gap-1">
                    {[0, 1, 2].map(i => (
                      <motion.div
                        key={i}
                        animate={{ y: [0, -4, 0] }}
                        transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.2 }}
                        className="w-2 h-2 bg-slate-400 rounded-full"
                      />
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 px-4 py-3 flex-shrink-0">
          {/* Recording indicator */}
          <AnimatePresence>
            {isRecording && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="flex items-center gap-3 mb-3 px-3 py-2 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800"
              >
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="w-3 h-3 bg-red-500 rounded-full"
                />
                <span className="text-red-600 dark:text-red-400 text-sm flex-1" style={{ fontWeight: 600 }}>
                  Recording... {Math.floor(recordTime / 60)}:{String(recordTime % 60).padStart(2, '0')}
                </span>
                <button
                  onClick={() => { setIsRecording(false); setRecordTime(0); if (recordTimerRef.current) clearInterval(recordTimerRef.current); }}
                  className="text-red-400 hover:text-red-600 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center gap-2">
            {/* Attach */}
            <div className="relative">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => { setShowAttach(!showAttach); setShowEmoji(false); }}
                className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
                  showAttach
                    ? 'bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400'
                    : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Paperclip className="w-4.5 h-4.5" />
              </motion.button>

              <AnimatePresence>
                {showAttach && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 10 }}
                    className="absolute bottom-12 left-0 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 p-2 flex gap-2"
                  >
                    <button
                      onClick={() => handleFileAttach('image')}
                      className="flex flex-col items-center gap-1 px-4 py-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                    >
                      <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/40 rounded-xl flex items-center justify-center">
                        <ImageIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                      </div>
                      <span className="text-xs text-slate-600 dark:text-slate-300" style={{ fontWeight: 500 }}>Photo</span>
                    </button>
                    <button
                      onClick={() => handleFileAttach('file')}
                      className="flex flex-col items-center gap-1 px-4 py-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                    >
                      <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900/40 rounded-xl flex items-center justify-center">
                        <FileText className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                      </div>
                      <span className="text-xs text-slate-600 dark:text-slate-300" style={{ fontWeight: 500 }}>File</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Input */}
            <div className="flex-1 relative">
              <input
                ref={inputRef}
                type="text"
                placeholder={isAI ? 'Ask Nexus AI anything...' : 'Type a message...'}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                className="w-full bg-slate-100 dark:bg-slate-800 rounded-2xl pl-4 pr-4 py-2.5 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500/30 text-sm transition-all"
              />
            </div>

            {/* Emoji */}
            <div className="relative">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => { setShowEmoji(!showEmoji); setShowAttach(false); }}
                className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
                  showEmoji
                    ? 'bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400'
                    : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Smile className="w-4.5 h-4.5" />
              </motion.button>

              <AnimatePresence>
                {showEmoji && (
                  <EmojiPickerPanel
                    onSelect={handleEmojiSelect}
                    onClose={() => setShowEmoji(false)}
                  />
                )}
              </AnimatePresence>
            </div>

            {/* Voice / Send */}
            {input.trim() ? (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleSend}
                className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center text-white shadow-lg shadow-purple-500/25"
              >
                <Send className="w-4 h-4" />
              </motion.button>
            ) : (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.9 }}
                onClick={toggleRecording}
                className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
                  isRecording
                    ? 'bg-red-500 text-white'
                    : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {isRecording ? <StopCircle className="w-4.5 h-4.5" /> : <Mic className="w-4.5 h-4.5" />}
              </motion.button>
            )}
          </div>
        </div>
      </div>

      {/* Info Panel */}
      <AnimatePresence>
        {showInfo && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 280, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden flex-shrink-0"
          >
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-slate-900 dark:text-white text-sm" style={{ fontWeight: 700 }}>
                {isGroup ? 'Group Info' : 'Contact Info'}
              </h3>
              <button onClick={() => setShowInfo(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {/* Avatar & Name */}
              <div className="flex flex-col items-center mb-6">
                {isAI ? (
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center mb-3">
                    <Bot className="w-10 h-10 text-white" />
                  </div>
                ) : isGroup ? (
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-orange-400 to-pink-500 flex items-center justify-center mb-3">
                    <Users className="w-10 h-10 text-white" />
                  </div>
                ) : chatAvatar ? (
                  <img src={chatAvatar} alt={chatName} className="w-20 h-20 rounded-2xl object-cover mb-3" />
                ) : (
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white text-2xl mb-3" style={{ fontWeight: 700 }}>
                    {chatName[0]}
                  </div>
                )}
                <h3 className="text-slate-900 dark:text-white mb-1 text-center" style={{ fontWeight: 700 }}>{chatName}</h3>
                {otherUser && (
                  <p className="text-sm text-slate-500 dark:text-slate-400">{otherUser.email}</p>
                )}
                {isGroup && (
                  <p className="text-sm text-slate-500 dark:text-slate-400">{chat.participantIds.length} members</p>
                )}
              </div>

              {/* Bio/Description */}
              {otherUser?.bio && (
                <div className="mb-4 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-1" style={{ fontWeight: 600 }}>About</p>
                  <p className="text-sm text-slate-700 dark:text-slate-300">{otherUser.bio}</p>
                </div>
              )}

              {isGroup && chat.description && (
                <div className="mb-4 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-1" style={{ fontWeight: 600 }}>Description</p>
                  <p className="text-sm text-slate-700 dark:text-slate-300">{chat.description}</p>
                </div>
              )}

              {/* Group Members */}
              {isGroup && (
                <div className="mb-4">
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-2" style={{ fontWeight: 600 }}>Members</p>
                  <div className="space-y-2">
                    {chat.participantIds.map(id => {
                      const member = id === 'user-me'
                        ? { ...users[0], name: 'You' }
                        : users.find(u => u.id === id);
                      if (!member) return null;
                      return (
                        <div key={id} className="flex items-center gap-2">
                          {member.avatar ? (
                            <img src={member.avatar} alt={member.name} className="w-8 h-8 rounded-full object-cover" />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white text-xs" style={{ fontWeight: 700 }}>
                              {member.name[0]}
                            </div>
                          )}
                          <div>
                            <p className="text-slate-900 dark:text-white text-sm" style={{ fontWeight: 500 }}>
                              {id === 'user-me' ? 'You' : member.name}
                            </p>
                            <p className="text-xs text-slate-400">{member.status}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Quick Actions */}
              {!isAI && !isGroup && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => otherUser && initiateCall(otherUser.id, 'audio')}
                    className="flex flex-col items-center gap-1.5 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors"
                  >
                    <Phone className="w-5 h-5 text-slate-600 dark:text-slate-300" />
                    <span className="text-xs text-slate-600 dark:text-slate-300" style={{ fontWeight: 500 }}>Call</span>
                  </button>
                  <button
                    onClick={() => otherUser && initiateCall(otherUser.id, 'video')}
                    className="flex flex-col items-center gap-1.5 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors"
                  >
                    <Video className="w-5 h-5 text-slate-600 dark:text-slate-300" />
                    <span className="text-xs text-slate-600 dark:text-slate-300" style={{ fontWeight: 500 }}>Video</span>
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}