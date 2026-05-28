import { useEffect } from 'react';
import { motion } from 'motion/react';
import { Bot, Zap, MessageSquare, Code, FileText, Globe, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ChatWindow } from '../chat/ChatWindow';

const suggestions = [
  { icon: Code, label: 'Write code', prompt: 'Help me write a React component for...' },
  { icon: FileText, label: 'Draft content', prompt: 'Write a professional email about...' },
  { icon: Globe, label: 'Translate text', prompt: 'Translate this text to Spanish: ...' },
  { icon: Sparkles, label: 'Creative ideas', prompt: 'Give me 5 creative ideas for...' },
];

export function AIPanel() {
  const { setActiveChatId, activeChatId, chats, sendMessage } = useApp();

  const aiChat = chats.find(c => c.participantIds.includes('ai-assistant'));

  useEffect(() => {
    if (aiChat && activeChatId !== aiChat.id) {
      setActiveChatId(aiChat.id);
    }
  }, []);

  const handleSuggestion = (prompt: string) => {
    if (aiChat) {
      setActiveChatId(aiChat.id);
      setTimeout(() => sendMessage(prompt), 100);
    }
  };

  return (
    <div className="flex-1 flex overflow-hidden">
      {activeChatId === aiChat?.id ? (
        <ChatWindow />
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-900 p-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center max-w-md"
          >
            {/* AI Icon */}
            <div className="relative mx-auto mb-6 w-20 h-20">
              <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-blue-500 rounded-3xl flex items-center justify-center shadow-xl">
                <Bot className="w-10 h-10 text-white" />
              </div>
              <motion.div
                animate={{ scale: [1, 1.3, 1], opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white dark:border-slate-900"
              />
            </div>

            <h2 className="text-slate-900 dark:text-white mb-2" style={{ fontWeight: 700 }}>Nexus AI Assistant</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm mb-8 leading-relaxed">
              Your intelligent AI companion. Ask me anything — from coding help to creative writing, research, and more.
            </p>

            {/* Features */}
            <div className="grid grid-cols-2 gap-3 mb-8">
              {suggestions.map(({ icon: Icon, label, prompt }) => (
                <motion.button
                  key={label}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleSuggestion(prompt)}
                  className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-purple-300 dark:hover:border-purple-700 transition-all text-left shadow-sm"
                >
                  <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center mb-2">
                    <Icon className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  </div>
                  <p className="text-slate-900 dark:text-white text-sm" style={{ fontWeight: 600 }}>{label}</p>
                  <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5 truncate">{prompt}</p>
                </motion.button>
              ))}
            </div>

            <button
              onClick={() => aiChat && setActiveChatId(aiChat.id)}
              className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl hover:from-purple-500 hover:to-blue-500 transition-all shadow-lg shadow-purple-500/20"
              style={{ fontWeight: 600 }}
            >
              <MessageSquare className="w-4 h-4" />
              Start Chatting with Nexus AI
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
}
