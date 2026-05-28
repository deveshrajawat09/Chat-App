import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Check, CheckCheck, Clock, Download, FileText,
  Mic, SmilePlus, Reply, Trash2, MoreHorizontal, Bot,
  CornerUpLeft,
} from 'lucide-react';
import { Message, User, formatMessageTime } from '../../data/mockData';
import { useApp } from '../../context/AppContext';

interface MessageBubbleProps {
  message: Message;
  sender: User | undefined;
  isMe: boolean;
  showAvatar: boolean;
  isGroup: boolean;
}

const QUICK_REACTIONS = ['👍', '❤️', '😂', '😮', '😢', '🙏'];

export function MessageBubble({ message, sender, isMe, showAvatar, isGroup }: MessageBubbleProps) {
  const { addReaction } = useApp();
  const [showActions, setShowActions] = useState(false);
  const [showReactionPicker, setShowReactionPicker] = useState(false);

  const statusIcon = () => {
    switch (message.status) {
      case 'sending': return <Clock className="w-3 h-3 text-slate-400" />;
      case 'sent': return <Check className="w-3 h-3 text-slate-400" />;
      case 'delivered': return <CheckCheck className="w-3 h-3 text-slate-400" />;
      case 'read': return <CheckCheck className="w-3 h-3 text-blue-400" />;
    }
  };

  const isAI = message.type === 'ai';

  const renderContent = () => {
    switch (message.type) {
      case 'image':
        return (
          <div className="rounded-xl overflow-hidden mt-1">
            <img
              src={message.fileUrl || ''}
              alt="Shared image"
              className="max-w-xs max-h-60 object-cover"
            />
          </div>
        );

      case 'file':
        return (
          <div className={`flex items-center gap-3 px-4 py-3 rounded-xl mt-1 ${
            isMe ? 'bg-white/10' : 'bg-slate-100 dark:bg-slate-700'
          }`}>
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
              isMe ? 'bg-white/20' : 'bg-purple-100 dark:bg-purple-900/30'
            }`}>
              <FileText className={`w-5 h-5 ${isMe ? 'text-white' : 'text-purple-600 dark:text-purple-400'}`} />
            </div>
            <div className="flex-1 min-w-0">
              <p className={`text-sm truncate ${isMe ? 'text-white' : 'text-slate-900 dark:text-white'}`} style={{ fontWeight: 600 }}>
                {message.fileName || 'File'}
              </p>
              <p className={`text-xs ${isMe ? 'text-white/70' : 'text-slate-500'}`}>
                {message.fileSize || 'Unknown size'}
              </p>
            </div>
            <button className={`p-1.5 rounded-lg transition-colors ${
              isMe ? 'hover:bg-white/20 text-white' : 'hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-300'
            }`}>
              <Download className="w-4 h-4" />
            </button>
          </div>
        );

      case 'voice':
        return (
          <div className={`flex items-center gap-3 px-4 py-3 rounded-xl mt-1 min-w-[200px] ${
            isMe ? 'bg-white/10' : 'bg-slate-100 dark:bg-slate-700'
          }`}>
            <button className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${
              isMe ? 'bg-white/20 text-white' : 'bg-purple-600 text-white'
            }`}>
              <Mic className="w-4 h-4" />
            </button>
            <div className="flex-1">
              {/* Waveform visualization */}
              <div className="flex items-center gap-0.5 h-8">
                {Array.from({ length: 28 }, (_, i) => (
                  <div
                    key={i}
                    className={`w-1 rounded-full ${isMe ? 'bg-white/60' : 'bg-purple-500/60'}`}
                    style={{ height: `${20 + Math.sin(i * 0.5) * 12 + Math.random() * 8}%` }}
                  />
                ))}
              </div>
              <p className={`text-xs mt-1 ${isMe ? 'text-white/70' : 'text-slate-500'}`}>
                {message.duration ? `${Math.floor(message.duration / 60)}:${String(message.duration % 60).padStart(2, '0')}` : '0:00'}
              </p>
            </div>
          </div>
        );

      case 'ai':
        // Render markdown-like content for AI
        return (
          <div className={`text-sm ${isMe ? 'text-white' : 'text-slate-800 dark:text-slate-100'} whitespace-pre-wrap leading-relaxed`}>
            {message.content.split('\n').map((line, i) => {
              // Bold
              const parts = line.split(/(\*\*[^*]+\*\*)/g);
              return (
                <div key={i} className={line === '' ? 'h-2' : ''}>
                  {parts.map((part, j) => {
                    if (part.startsWith('**') && part.endsWith('**')) {
                      return <strong key={j}>{part.slice(2, -2)}</strong>;
                    }
                    if (part.startsWith('• ')) {
                      return <span key={j} className="flex items-start gap-1"><span className="text-purple-400 mt-0.5">•</span><span>{part.slice(2)}</span></span>;
                    }
                    return <span key={j}>{part}</span>;
                  })}
                </div>
              );
            })}
          </div>
        );

      default:
        return (
          <p className={`text-sm leading-relaxed ${isMe ? 'text-white' : 'text-slate-800 dark:text-slate-100'} whitespace-pre-wrap`}>
            {message.content}
          </p>
        );
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex gap-2 group ${isMe ? 'flex-row-reverse' : 'flex-row'} items-end mb-1`}
    >
      {/* Avatar */}
      <div className="flex-shrink-0 w-8">
        {showAvatar && !isMe && (
          <div className="relative">
            {isAI ? (
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                <Bot className="w-4 h-4 text-white" />
              </div>
            ) : sender?.avatar ? (
              <img src={sender.avatar} alt={sender.name} className="w-8 h-8 rounded-full object-cover" />
            ) : (
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white text-xs" style={{ fontWeight: 700 }}>
                {sender?.name?.[0]}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Message content */}
      <div className={`max-w-[75%] relative ${isMe ? 'items-end' : 'items-start'} flex flex-col`}>
        {/* Sender name (groups) */}
        {isGroup && !isMe && showAvatar && (
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-1 ml-1" style={{ fontWeight: 600 }}>
            {isAI ? 'Nexus AI' : sender?.name?.split(' ')[0]}
          </p>
        )}

        {/* Bubble */}
        <div
          className={`relative rounded-2xl px-4 py-2.5 cursor-pointer ${
            isAI
              ? 'bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-950/40 dark:to-blue-950/40 border border-purple-100 dark:border-purple-900/40'
              : isMe
              ? 'bg-gradient-to-br from-purple-600 to-blue-600 rounded-br-sm'
              : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-bl-sm shadow-sm'
          }`}
          onMouseEnter={() => setShowActions(true)}
          onMouseLeave={() => { setShowActions(false); setShowReactionPicker(false); }}
        >
          {/* AI indicator */}
          {isAI && (
            <div className="flex items-center gap-1.5 mb-2">
              <div className="w-4 h-4 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                <Bot className="w-2.5 h-2.5 text-white" />
              </div>
              <span className="text-xs text-purple-600 dark:text-purple-400" style={{ fontWeight: 600 }}>Nexus AI</span>
            </div>
          )}

          {renderContent()}

          {/* Timestamp & status */}
          <div className={`flex items-center gap-1 mt-1.5 ${isMe ? 'justify-end' : 'justify-start'}`}>
            <span className={`text-xs ${isMe ? 'text-white/60' : 'text-slate-400'}`}>
              {formatMessageTime(new Date(message.timestamp))}
            </span>
            {message.isEdited && (
              <span className={`text-xs italic ${isMe ? 'text-white/50' : 'text-slate-400'}`}>(edited)</span>
            )}
            {isMe && statusIcon()}
          </div>

          {/* Hover Actions */}
          <AnimatePresence>
            {showActions && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className={`absolute -top-9 ${isMe ? 'right-0' : 'left-0'} flex items-center gap-1 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 px-1 py-1`}
              >
                <button
                  onClick={() => setShowReactionPicker(!showReactionPicker)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                  title="Add reaction"
                >
                  <SmilePlus className="w-3.5 h-3.5" />
                </button>
                <button
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                  title="Reply"
                >
                  <Reply className="w-3.5 h-3.5" />
                </button>
                <button
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 hover:text-red-500 transition-colors"
                  title="Delete"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Quick Reaction Picker */}
          <AnimatePresence>
            {showReactionPicker && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 5 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className={`absolute -top-16 ${isMe ? 'right-0' : 'left-0'} flex items-center gap-1 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 px-2 py-2`}
              >
                {QUICK_REACTIONS.map(emoji => (
                  <button
                    key={emoji}
                    onClick={() => { addReaction(message.id, emoji); setShowReactionPicker(false); }}
                    className="text-xl hover:scale-125 transition-transform"
                  >
                    {emoji}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Reactions */}
        {message.reactions.length > 0 && (
          <div className={`flex flex-wrap gap-1 mt-1 ${isMe ? 'justify-end' : 'justify-start'}`}>
            {message.reactions.map((reaction, i) => (
              <motion.button
                key={`${reaction.emoji}-${i}`}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => addReaction(message.id, reaction.emoji)}
                className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs border transition-colors ${
                  reaction.userIds.includes('user-me')
                    ? 'bg-purple-100 dark:bg-purple-900/40 border-purple-300 dark:border-purple-700 text-purple-700 dark:text-purple-300'
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                <span>{reaction.emoji}</span>
                <span style={{ fontWeight: 600 }}>{reaction.userIds.length}</span>
              </motion.button>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
