import { useState } from 'react';
import { motion } from 'motion/react';
import { Search, Phone, Video, MessageSquare, UserPlus, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getStatusColor, getStatusText, User } from '../../data/mockData';

export function ContactsPanel() {
  const { users, chats, setActiveChatId, setActiveView, initiateCall, addNotification } = useApp();
  const [search, setSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const contacts = users.filter(u =>
    u.id !== 'user-me' &&
    u.id !== 'ai-assistant' &&
    u.name.toLowerCase().includes(search.toLowerCase())
  );

  const groupedContacts = contacts.reduce((acc, user) => {
    const letter = user.name[0].toUpperCase();
    if (!acc[letter]) acc[letter] = [];
    acc[letter].push(user);
    return acc;
  }, {} as Record<string, User[]>);

  const sortedLetters = Object.keys(groupedContacts).sort();

  const openChat = (userId: string) => {
    const chat = chats.find(c => c.type === 'private' && c.participantIds.includes(userId) && c.participantIds.includes('user-me'));
    if (chat) {
      setActiveChatId(chat.id);
      setActiveView('chats');
      setSelectedUser(null);
    } else {
      addNotification('Chat not found. Please use New Chat.', 'info');
    }
  };

  return (
    <div className="flex-1 flex overflow-hidden bg-white dark:bg-slate-900">
      {/* Contacts List */}
      <div className="w-80 flex flex-col border-r border-slate-200 dark:border-slate-800">
        {/* Header */}
        <div className="px-4 pt-5 pb-3">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-slate-900 dark:text-white" style={{ fontWeight: 700 }}>Contacts</h2>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => addNotification('Contact request feature coming soon!', 'info')}
              className="w-8 h-8 rounded-lg bg-purple-600 flex items-center justify-center text-white hover:bg-purple-700 transition-colors"
            >
              <UserPlus className="w-4 h-4" />
            </motion.button>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search contacts..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-slate-100 dark:bg-slate-800 rounded-xl pl-9 pr-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500/30"
            />
          </div>
        </div>

        {/* Online section */}
        <div className="px-4 py-2">
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-2" style={{ fontWeight: 600 }}>
            ONLINE ({contacts.filter(u => u.status === 'online').length})
          </p>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {contacts.filter(u => u.status === 'online').map(user => (
              <motion.button
                key={user.id}
                whileHover={{ scale: 1.05 }}
                onClick={() => setSelectedUser(user)}
                className="flex flex-col items-center gap-1 flex-shrink-0"
              >
                <div className="relative">
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.name} className="w-12 h-12 rounded-full object-cover ring-2 ring-green-500/30" />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white" style={{ fontWeight: 700 }}>
                      {user.name[0]}
                    </div>
                  )}
                  <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-white dark:border-slate-900" />
                </div>
                <span className="text-xs text-slate-600 dark:text-slate-400 truncate max-w-[52px]">
                  {user.name.split(' ')[0]}
                </span>
              </motion.button>
            ))}
          </div>
        </div>

        {/* All contacts list */}
        <div className="flex-1 overflow-y-auto">
          {sortedLetters.map(letter => (
            <div key={letter}>
              <div className="sticky top-0 px-4 py-1.5 bg-slate-50 dark:bg-slate-800/50 border-y border-slate-100 dark:border-slate-700/50">
                <span className="text-xs text-slate-500 dark:text-slate-400" style={{ fontWeight: 700 }}>{letter}</span>
              </div>
              {groupedContacts[letter].map(user => (
                <motion.button
                  key={user.id}
                  whileHover={{ backgroundColor: 'rgba(124, 58, 237, 0.05)' }}
                  onClick={() => setSelectedUser(user)}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${
                    selectedUser?.id === user.id ? 'bg-purple-50 dark:bg-purple-950/20' : ''
                  }`}
                >
                  <div className="relative flex-shrink-0">
                    {user.avatar ? (
                      <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-xl object-cover" />
                    ) : (
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white" style={{ fontWeight: 700 }}>
                        {user.name[0]}
                      </div>
                    )}
                    <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white dark:border-slate-900 ${getStatusColor(user.status)}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-slate-900 dark:text-white text-sm truncate" style={{ fontWeight: 500 }}>{user.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user.bio}</p>
                  </div>
                </motion.button>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Contact Detail */}
      {selectedUser ? (
        <motion.div
          key={selectedUser.id}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex-1 flex flex-col items-center p-8 bg-slate-50 dark:bg-slate-900 overflow-y-auto"
        >
          <button
            onClick={() => setSelectedUser(null)}
            className="self-end text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 mb-4"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Profile */}
          <div className="flex flex-col items-center mb-8">
            <div className="relative mb-4">
              {selectedUser.avatar ? (
                <img src={selectedUser.avatar} alt={selectedUser.name} className="w-28 h-28 rounded-3xl object-cover shadow-xl" />
              ) : (
                <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white text-4xl shadow-xl" style={{ fontWeight: 700 }}>
                  {selectedUser.name[0]}
                </div>
              )}
              <span className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-3 border-white dark:border-slate-900 ${getStatusColor(selectedUser.status)}`} />
            </div>
            <h2 className="text-slate-900 dark:text-white mb-1" style={{ fontWeight: 700 }}>{selectedUser.name}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">{selectedUser.email}</p>
            <span className={`text-xs px-2.5 py-0.5 rounded-full ${
              selectedUser.status === 'online' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
              selectedUser.status === 'away' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
              selectedUser.status === 'busy' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
              'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400'
            }`} style={{ fontWeight: 500 }}>
              {getStatusText(selectedUser.status)}
            </span>
          </div>

          {/* Bio */}
          <div className="w-full max-w-sm bg-white dark:bg-slate-800 rounded-2xl p-4 mb-4 border border-slate-200 dark:border-slate-700">
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-2" style={{ fontWeight: 600 }}>BIO</p>
            <p className="text-slate-700 dark:text-slate-300 text-sm">{selectedUser.bio || 'No bio set'}</p>
          </div>

          {/* Phone */}
          {selectedUser.phone && (
            <div className="w-full max-w-sm bg-white dark:bg-slate-800 rounded-2xl p-4 mb-6 border border-slate-200 dark:border-slate-700">
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-2" style={{ fontWeight: 600 }}>PHONE</p>
              <p className="text-slate-700 dark:text-slate-300 text-sm">{selectedUser.phone}</p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="w-full max-w-sm grid grid-cols-3 gap-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => openChat(selectedUser.id)}
              className="flex flex-col items-center gap-2 p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-purple-300 dark:hover:border-purple-700 transition-colors"
            >
              <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center">
                <MessageSquare className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <span className="text-xs text-slate-600 dark:text-slate-300" style={{ fontWeight: 500 }}>Message</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => initiateCall(selectedUser.id, 'audio')}
              className="flex flex-col items-center gap-2 p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-green-300 dark:hover:border-green-700 transition-colors"
            >
              <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center">
                <Phone className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <span className="text-xs text-slate-600 dark:text-slate-300" style={{ fontWeight: 500 }}>Audio Call</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => initiateCall(selectedUser.id, 'video')}
              className="flex flex-col items-center gap-2 p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-700 transition-colors"
            >
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
                <Video className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <span className="text-xs text-slate-600 dark:text-slate-300" style={{ fontWeight: 500 }}>Video Call</span>
            </motion.button>
          </div>
        </motion.div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-900 text-slate-400">
          <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-3xl flex items-center justify-center mb-4">
            <Search className="w-10 h-10 opacity-40" />
          </div>
          <p className="text-sm" style={{ fontWeight: 500 }}>Select a contact to view details</p>
        </div>
      )}
    </div>
  );
}
