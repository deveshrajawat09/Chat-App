import { useState } from 'react';
import { motion } from 'motion/react';
import {
  User, Bell, Shield, Palette, Globe, HelpCircle, LogOut,
  Camera, Edit3, Save, X, Sun, Moon, Check, Volume2, VolumeX,
  Eye, EyeOff, Smartphone, Monitor, ChevronRight,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getStatusColor, UserStatus } from '../../data/mockData';

type SettingsSection = 'profile' | 'notifications' | 'privacy' | 'appearance' | 'about';

const sections: { id: SettingsSection; icon: typeof User; label: string }[] = [
  { id: 'profile', icon: User, label: 'Profile' },
  { id: 'notifications', icon: Bell, label: 'Notifications' },
  { id: 'privacy', icon: Shield, label: 'Privacy & Security' },
  { id: 'appearance', icon: Palette, label: 'Appearance' },
  { id: 'about', icon: HelpCircle, label: 'About' },
];

export function SettingsPanel() {
  const { currentUser, theme, toggleTheme, logout, updateProfile, addNotification } = useApp();
  const [activeSection, setActiveSection] = useState<SettingsSection>('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(currentUser?.name || '');
  const [editBio, setEditBio] = useState(currentUser?.bio || '');
  const [editStatus, setEditStatus] = useState<UserStatus>(currentUser?.status || 'online');
  const [notifications, setNotifications] = useState({ messages: true, calls: true, sounds: true, desktop: false });
  const [privacy, setPrivacy] = useState({ lastSeen: true, readReceipts: true, twoFactor: false });

  const handleSaveProfile = () => {
    updateProfile({ name: editName, bio: editBio, status: editStatus });
    setIsEditing(false);
  };

  const renderSection = () => {
    switch (activeSection) {
      case 'profile':
        return (
          <div className="p-6">
            <h3 className="text-slate-900 dark:text-white mb-6" style={{ fontWeight: 700 }}>Profile Settings</h3>

            {/* Avatar */}
            <div className="flex flex-col items-center mb-8">
              <div className="relative mb-3">
                {currentUser?.avatar ? (
                  <img src={currentUser.avatar} alt={currentUser.name} className="w-24 h-24 rounded-2xl object-cover" />
                ) : (
                  <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white text-3xl" style={{ fontWeight: 700 }}>
                    {currentUser?.name?.[0]}
                  </div>
                )}
                <button
                  onClick={() => addNotification('Avatar upload coming soon!', 'info')}
                  className="absolute -bottom-2 -right-2 w-8 h-8 bg-purple-600 rounded-xl flex items-center justify-center text-white shadow-lg hover:bg-purple-700 transition-colors"
                >
                  <Camera className="w-4 h-4" />
                </button>
              </div>
              <div className="flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${getStatusColor(editStatus)}`} />
                <span className="text-sm text-slate-500 dark:text-slate-400">{editStatus}</span>
              </div>
            </div>

            {isEditing ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1.5" style={{ fontWeight: 600 }}>DISPLAY NAME</label>
                  <input
                    value={editName}
                    onChange={e => setEditName(e.target.value)}
                    className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500/30 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1.5" style={{ fontWeight: 600 }}>BIO</label>
                  <textarea
                    value={editBio}
                    onChange={e => setEditBio(e.target.value)}
                    rows={3}
                    className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500/30 text-sm resize-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1.5" style={{ fontWeight: 600 }}>STATUS</label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['online', 'away', 'busy', 'offline'] as UserStatus[]).map(s => (
                      <button
                        key={s}
                        onClick={() => setEditStatus(s)}
                        className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border transition-all text-sm ${
                          editStatus === s
                            ? 'border-purple-500 bg-purple-50 dark:bg-purple-950/20'
                            : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                        }`}
                      >
                        <span className={`w-2.5 h-2.5 rounded-full ${getStatusColor(s)}`} />
                        <span className="text-slate-700 dark:text-slate-300 capitalize" style={{ fontWeight: 500 }}>{s}</span>
                        {editStatus === s && <Check className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 ml-auto" />}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex gap-3 pt-2">
                  <button
                    onClick={handleSaveProfile}
                    className="flex-1 flex items-center justify-center gap-2 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl transition-colors"
                    style={{ fontWeight: 600 }}
                  >
                    <Save className="w-4 h-4" />
                    Save Changes
                  </button>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="px-4 py-3 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-4">
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-1" style={{ fontWeight: 600 }}>NAME</p>
                  <p className="text-slate-900 dark:text-white" style={{ fontWeight: 500 }}>{currentUser?.name}</p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-4">
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-1" style={{ fontWeight: 600 }}>EMAIL</p>
                  <p className="text-slate-900 dark:text-white" style={{ fontWeight: 500 }}>{currentUser?.email}</p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-4">
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-1" style={{ fontWeight: 600 }}>BIO</p>
                  <p className="text-slate-900 dark:text-white" style={{ fontWeight: 500 }}>{currentUser?.bio || 'No bio set'}</p>
                </div>
                <button
                  onClick={() => setIsEditing(true)}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl transition-colors"
                  style={{ fontWeight: 600 }}
                >
                  <Edit3 className="w-4 h-4" />
                  Edit Profile
                </button>
              </div>
            )}
          </div>
        );

      case 'notifications':
        return (
          <div className="p-6">
            <h3 className="text-slate-900 dark:text-white mb-6" style={{ fontWeight: 700 }}>Notification Settings</h3>
            <div className="space-y-3">
              {[
                { key: 'messages', label: 'Message Notifications', desc: 'Get notified for new messages', icon: Bell },
                { key: 'calls', label: 'Call Notifications', desc: 'Get notified for incoming calls', icon: Smartphone },
                { key: 'sounds', label: 'Sound Alerts', desc: 'Play sounds for notifications', icon: Volume2 },
                { key: 'desktop', label: 'Desktop Notifications', desc: 'Show browser notifications', icon: Monitor },
              ].map(({ key, label, desc, icon: Icon }) => (
                <div key={key} className="flex items-center gap-4 p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl">
                  <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center">
                    <Icon className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div className="flex-1">
                    <p className="text-slate-900 dark:text-white text-sm" style={{ fontWeight: 600 }}>{label}</p>
                    <p className="text-slate-500 dark:text-slate-400 text-xs">{desc}</p>
                  </div>
                  <button
                    onClick={() => setNotifications(prev => ({ ...prev, [key]: !prev[key as keyof typeof prev] }))}
                    className={`relative w-12 h-6 rounded-full transition-colors ${
                      notifications[key as keyof typeof notifications] ? 'bg-purple-600' : 'bg-slate-300 dark:bg-slate-600'
                    }`}
                  >
                    <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform ${
                      notifications[key as keyof typeof notifications] ? 'translate-x-6' : 'translate-x-0.5'
                    }`} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        );

      case 'privacy':
        return (
          <div className="p-6">
            <h3 className="text-slate-900 dark:text-white mb-6" style={{ fontWeight: 700 }}>Privacy & Security</h3>
            <div className="space-y-3">
              {[
                { key: 'lastSeen', label: 'Show Last Seen', desc: 'Let others see when you were last active', icon: Eye },
                { key: 'readReceipts', label: 'Read Receipts', desc: 'Show when you\'ve read messages', icon: Check },
                { key: 'twoFactor', label: 'Two-Factor Authentication', desc: 'Add an extra layer of security', icon: Shield },
              ].map(({ key, label, desc, icon: Icon }) => (
                <div key={key} className="flex items-center gap-4 p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl">
                  <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
                    <Icon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="flex-1">
                    <p className="text-slate-900 dark:text-white text-sm" style={{ fontWeight: 600 }}>{label}</p>
                    <p className="text-slate-500 dark:text-slate-400 text-xs">{desc}</p>
                  </div>
                  <button
                    onClick={() => {
                      setPrivacy(prev => ({ ...prev, [key]: !prev[key as keyof typeof prev] }));
                      addNotification('Setting updated!', 'success');
                    }}
                    className={`relative w-12 h-6 rounded-full transition-colors ${
                      privacy[key as keyof typeof privacy] ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-600'
                    }`}
                  >
                    <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform ${
                      privacy[key as keyof typeof privacy] ? 'translate-x-6' : 'translate-x-0.5'
                    }`} />
                  </button>
                </div>
              ))}
            </div>

            {/* Change Password */}
            <div className="mt-4 p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl">
              <p className="text-slate-900 dark:text-white text-sm mb-3" style={{ fontWeight: 600 }}>Change Password</p>
              <button
                onClick={() => addNotification('Password change coming soon!', 'info')}
                className="w-full py-2.5 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 rounded-xl transition-colors text-sm"
                style={{ fontWeight: 500 }}
              >
                Update Password
              </button>
            </div>
          </div>
        );

      case 'appearance':
        return (
          <div className="p-6">
            <h3 className="text-slate-900 dark:text-white mb-6" style={{ fontWeight: 700 }}>Appearance</h3>

            {/* Theme */}
            <div className="mb-6">
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-3" style={{ fontWeight: 600 }}>THEME</p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => theme === 'dark' && toggleTheme()}
                  className={`p-4 rounded-2xl border-2 transition-all ${
                    theme === 'light'
                      ? 'border-purple-500 bg-purple-50 dark:bg-purple-950/20'
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
                  }`}
                >
                  <div className="w-10 h-10 bg-white rounded-xl shadow-md flex items-center justify-center mx-auto mb-2">
                    <Sun className="w-5 h-5 text-yellow-500" />
                  </div>
                  <p className="text-slate-700 dark:text-slate-300 text-sm" style={{ fontWeight: 500 }}>Light Mode</p>
                  {theme === 'light' && (
                    <div className="mt-1 flex items-center justify-center gap-1">
                      <Check className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                      <span className="text-xs text-purple-600 dark:text-purple-400" style={{ fontWeight: 600 }}>Active</span>
                    </div>
                  )}
                </button>
                <button
                  onClick={() => theme === 'light' && toggleTheme()}
                  className={`p-4 rounded-2xl border-2 transition-all ${
                    theme === 'dark'
                      ? 'border-purple-500 bg-purple-50 dark:bg-purple-950/20'
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
                  }`}
                >
                  <div className="w-10 h-10 bg-slate-900 rounded-xl shadow-md flex items-center justify-center mx-auto mb-2">
                    <Moon className="w-5 h-5 text-blue-400" />
                  </div>
                  <p className="text-slate-700 dark:text-slate-300 text-sm" style={{ fontWeight: 500 }}>Dark Mode</p>
                  {theme === 'dark' && (
                    <div className="mt-1 flex items-center justify-center gap-1">
                      <Check className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                      <span className="text-xs text-purple-600 dark:text-purple-400" style={{ fontWeight: 600 }}>Active</span>
                    </div>
                  )}
                </button>
              </div>
            </div>

            {/* Accent color */}
            <div className="mb-6">
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-3" style={{ fontWeight: 600 }}>ACCENT COLOR</p>
              <div className="flex gap-3">
                {[
                  'bg-purple-500', 'bg-blue-500', 'bg-green-500',
                  'bg-orange-500', 'bg-pink-500', 'bg-red-500', 'bg-cyan-500',
                ].map(color => (
                  <button
                    key={color}
                    onClick={() => addNotification('Color themes coming soon!', 'info')}
                    className={`w-8 h-8 rounded-full ${color} hover:scale-110 transition-transform shadow-md`}
                  />
                ))}
              </div>
            </div>

            {/* Font size */}
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-3" style={{ fontWeight: 600 }}>FONT SIZE</p>
              <div className="flex gap-2">
                {['Small', 'Medium', 'Large'].map((size, i) => (
                  <button
                    key={size}
                    onClick={() => addNotification(`Font size: ${size}`, 'info')}
                    className={`flex-1 py-2 rounded-xl border text-sm transition-colors ${
                      i === 1
                        ? 'border-purple-500 bg-purple-50 dark:bg-purple-950/20 text-purple-700 dark:text-purple-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                    }`}
                    style={{ fontWeight: 500 }}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          </div>
        );

      case 'about':
        return (
          <div className="p-6">
            <h3 className="text-slate-900 dark:text-white mb-6" style={{ fontWeight: 700 }}>About Nexus Chat</h3>
            <div className="flex flex-col items-center mb-8">
              <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-blue-500 rounded-3xl flex items-center justify-center mb-4 shadow-xl">
                <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <h2 className="text-slate-900 dark:text-white mb-1" style={{ fontWeight: 700 }}>Nexus Chat</h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm">Version 2.1.0 · Production</p>
            </div>

            <div className="space-y-2">
              {[
                { label: 'Terms of Service', href: '#' },
                { label: 'Privacy Policy', href: '#' },
                { label: 'Open Source Licenses', href: '#' },
                { label: 'Help & Support', href: '#' },
                { label: 'Send Feedback', href: '#' },
              ].map(({ label }) => (
                <button
                  key={label}
                  onClick={() => addNotification(`Opening ${label}...`, 'info')}
                  className="w-full flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-slate-800 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                >
                  <span className="text-slate-700 dark:text-slate-300 text-sm" style={{ fontWeight: 500 }}>{label}</span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>
              ))}
            </div>

            <button
              onClick={logout}
              className="w-full mt-6 flex items-center justify-center gap-2 py-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors border border-red-200 dark:border-red-800"
              style={{ fontWeight: 600 }}
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        );
    }
  };

  return (
    <div className="flex-1 flex overflow-hidden bg-white dark:bg-slate-900">
      {/* Sections List */}
      <div className="w-64 flex flex-col border-r border-slate-200 dark:border-slate-800">
        <div className="px-4 pt-5 pb-4 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-slate-900 dark:text-white" style={{ fontWeight: 700 }}>Settings</h2>
        </div>
        <nav className="flex-1 p-2">
          {sections.map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              onClick={() => setActiveSection(id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl mb-0.5 text-left transition-all ${
                activeSection === id
                  ? 'bg-purple-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-4.5 h-4.5" />
              <span className="text-sm" style={{ fontWeight: 500 }}>{label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Section Content */}
      <div className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-900/50">
        <motion.div
          key={activeSection}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.15 }}
        >
          {renderSection()}
        </motion.div>
      </div>
    </div>
  );
}
