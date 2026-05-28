import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { LeftNav } from '../components/layout/LeftNav';
import { ChatListPanel } from '../components/chat/ChatListPanel';
import { ChatWindow } from '../components/chat/ChatWindow';
import { ContactsPanel } from '../components/contacts/ContactsPanel';
import { CallsPanel } from '../components/calls/CallsPanel';
import { SettingsPanel } from '../components/settings/SettingsPanel';
import { AIPanel } from '../components/ai/AIPanel';
import { VideoCallOverlay } from '../components/video/VideoCallOverlay';
import { NotificationToast } from '../components/common/NotificationToast';

export default function MainApp() {
  const { activeView } = useApp();

  const renderMain = () => {
    switch (activeView) {
      case 'chats':
        return (
          <>
            <ChatListPanel />
            <ChatWindow />
          </>
        );
      case 'contacts':
        return <ContactsPanel />;
      case 'calls':
        return <CallsPanel />;
      case 'ai':
        return (
          <>
            <ChatListPanel />
            <AIPanel />
          </>
        );
      case 'settings':
        return <SettingsPanel />;
      default:
        return null;
    }
  };

  return (
    <div className="h-screen flex overflow-hidden bg-slate-50 dark:bg-slate-900">
      {/* Left Navigation */}
      <LeftNav />

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeView}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="flex-1 flex overflow-hidden"
          >
            {renderMain()}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Video Call Overlay */}
      <VideoCallOverlay />

      {/* Notification Toasts */}
      <NotificationToast />
    </div>
  );
}
