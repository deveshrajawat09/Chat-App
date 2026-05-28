import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  User, Chat, Message, CallLog,
  MOCK_USERS, MOCK_CHATS, MOCK_MESSAGES, MOCK_CALL_LOGS,
  generateId, AI_RESPONSES, UserStatus,
} from '../data/mockData';
import { supabase } from '../../utils/supabase/client';

// ============================================================
// TYPES
// ============================================================
export type AppView = 'chats' | 'contacts' | 'calls' | 'settings' | 'ai';

export interface CallState {
  isActive: boolean;
  isIncoming: boolean;
  callType: 'audio' | 'video';
  remoteUser: User | null;
  isMuted: boolean;
  isCameraOn: boolean;
  isScreenSharing: boolean;
  duration: number;
  status: 'ringing' | 'connecting' | 'connected' | 'ended';
}

interface AppContextType {
  // Auth
  currentUser: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateProfile: (updates: Partial<User>) => void;

  // Theme
  theme: 'light' | 'dark';
  toggleTheme: () => void;

  // View
  activeView: AppView;
  setActiveView: (view: AppView) => void;

  // Chats
  chats: Chat[];
  messages: Message[];
  activeChatId: string | null;
  setActiveChatId: (id: string | null) => void;
  sendMessage: (content: string, type?: Message['type'], fileData?: { fileName: string; fileSize: string; fileUrl: string }) => void;
  addReaction: (messageId: string, emoji: string) => void;
  typingUsers: Record<string, string[]>; // chatId -> userIds

  // Users
  users: User[];
  getUserById: (id: string) => User | undefined;

  // Call
  callState: CallState;
  initiateCall: (userId: string, type: 'audio' | 'video') => void;
  acceptCall: () => void;
  rejectCall: () => void;
  endCall: () => void;
  toggleMute: () => void;
  toggleCamera: () => void;
  toggleScreenShare: () => void;

  // Call logs
  callLogs: CallLog[];

  // Search
  searchQuery: string;
  setSearchQuery: (q: string) => void;

  // Notifications
  notifications: { id: string; message: string; type: 'info' | 'success' | 'warning' }[];
  addNotification: (msg: string, type?: 'info' | 'success' | 'warning') => void;
  dismissNotification: (id: string) => void;

  // OTP Connect
  generateOTP: () => Promise<string>;
  joinWithOTP: (code: string) => Promise<'joined' | 'not_found' | 'expired'>;
  activeOTP: { code: string; expiresAt: number } | null;
  clearOTP: () => void;
}

const AppContext = createContext<AppContextType | null>(null);

// ============================================================
// INITIAL CALL STATE
// ============================================================
const defaultCallState: CallState = {
  isActive: false,
  isIncoming: false,
  callType: 'video',
  remoteUser: null,
  isMuted: false,
  isCameraOn: true,
  isScreenSharing: false,
  duration: 0,
  status: 'ringing',
};

// ============================================================
// PROVIDER
// ============================================================
export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [activeView, setActiveView] = useState<AppView>('chats');
  const [chats, setChats] = useState<Chat[]>(MOCK_CHATS);
  const [messages, setMessages] = useState<Message[]>(MOCK_MESSAGES);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [callState, setCallState] = useState<CallState>(defaultCallState);
  const [callLogs, setCallLogs] = useState<CallLog[]>(MOCK_CALL_LOGS);
  const [searchQuery, setSearchQuery] = useState('');
  const [typingUsers, setTypingUsers] = useState<Record<string, string[]>>({});
  const [notifications, setNotifications] = useState<{ id: string; message: string; type: 'info' | 'success' | 'warning' }[]>([]);
  const [activeOTP, setActiveOTP] = useState<{ code: string; expiresAt: number } | null>(null);
  const callTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const typingTimerRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const otpTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Real Supabase user UUID (differs from local 'user-me' id)
  const supabaseUserIdRef = useRef<string | null>(null);
  // Maps local chat IDs → Supabase chat UUIDs for persistence
  const supabaseChatIdMap = useRef<Record<string, string>>({});

  // Sync auth state from Supabase
  useEffect(() => {
    const savedTheme = localStorage.getItem('nexus_theme') as 'light' | 'dark' | null;
    if (savedTheme) setTheme(savedTheme);

    // Get the current session on mount
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        const u = session.user;
        supabaseUserIdRef.current = u.id;
        setCurrentUser({
          id: 'user-me',
          name: u.user_metadata?.full_name || u.email?.split('@')[0] || 'User',
          email: u.email ?? '',
          avatar: u.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(u.id)}`,
          status: 'online',
          lastSeen: new Date(),
          bio: u.user_metadata?.bio || '',
        });
        setIsAuthenticated(true);
      }
    });

    // Listen for auth changes (login, logout, token refresh)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        const u = session.user;
        supabaseUserIdRef.current = u.id;
        setCurrentUser({
          id: 'user-me',
          name: u.user_metadata?.full_name || u.email?.split('@')[0] || 'User',
          email: u.email ?? '',
          avatar: u.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(u.id)}`,
          status: 'online',
          lastSeen: new Date(),
          bio: u.user_metadata?.bio || '',
        });
        setIsAuthenticated(true);
      } else {
        supabaseUserIdRef.current = null;
        setCurrentUser(null);
        setIsAuthenticated(false);
        setActiveChatId(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Apply theme to document
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('nexus_theme', theme);
  }, [theme]);

  // Simulate incoming typing for active chats
  useEffect(() => {
    if (!activeChatId || !isAuthenticated) return;
    const chat = chats.find(c => c.id === activeChatId);
    if (!chat) return;

    // Simulate random typing indicators for demo
    const randomDelay = Math.random() * 8000 + 5000;
    const timeout = setTimeout(() => {
      const otherParticipants = chat.participantIds.filter(id => id !== 'user-me' && id !== 'ai-assistant');
      if (otherParticipants.length === 0) return;
      const randomUser = otherParticipants[Math.floor(Math.random() * otherParticipants.length)];
      setTypingUsers(prev => ({ ...prev, [activeChatId]: [randomUser] }));
      setTimeout(() => {
        setTypingUsers(prev => ({ ...prev, [activeChatId]: [] }));
      }, 3000);
    }, randomDelay);

    return () => clearTimeout(timeout);
  }, [activeChatId, isAuthenticated, chats]);

  // Call timer
  useEffect(() => {
    if (callState.isActive && callState.status === 'connected') {
      callTimerRef.current = setInterval(() => {
        setCallState(prev => ({ ...prev, duration: prev.duration + 1 }));
      }, 1000);
    } else {
      if (callTimerRef.current) clearInterval(callTimerRef.current);
    }
    return () => { if (callTimerRef.current) clearInterval(callTimerRef.current); };
  }, [callState.isActive, callState.status]);

  // ============================================================
  // AUTH — powered by Supabase
  // ============================================================
  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      console.error('Login error:', error.message);
      return false;
    }
    return true;
  }, []);

  const signup = useCallback(async (name: string, email: string, password: string): Promise<boolean> => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: name },
      },
    });
    if (error) {
      console.error('Signup error:', error.message);
      return false;
    }
    return true;
  }, []);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    // onAuthStateChange will handle clearing state
  }, []);

  const updateProfile = useCallback((updates: Partial<User>) => {
    setCurrentUser(prev => {
      if (!prev) return null;
      const updated = { ...prev, ...updates };
      localStorage.setItem('nexus_user', JSON.stringify(updated));
      return updated;
    });
    addNotification('Profile updated successfully!', 'success');
  }, []);

  // ============================================================
  // THEME
  // ============================================================
  const toggleTheme = useCallback(() => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  }, []);

  // ============================================================
  // CHAT
  // ============================================================
  const sendMessage = useCallback((
    content: string,
    type: Message['type'] = 'text',
    fileData?: { fileName: string; fileSize: string; fileUrl: string }
  ) => {
    if (!activeChatId || !currentUser) return;
    const newMsg: Message = {
      id: generateId(),
      chatId: activeChatId,
      senderId: 'user-me',
      content,
      type,
      timestamp: new Date(),
      status: 'sending',
      reactions: [],
      ...(fileData || {}),
    };

    setMessages(prev => [...prev, newMsg]);

    // Update chat last message
    setChats(prev => prev.map(c =>
      c.id === activeChatId ? { ...c, lastMessage: newMsg, unreadCount: 0 } : c
    ));

    // Persist to Supabase if we have a real chat
    const sbChatId = supabaseChatIdMap.current[activeChatId];
    if (sbChatId && supabaseUserIdRef.current) {
      supabase.from('messages').insert({
        chat_id: sbChatId,
        sender_id: supabaseUserIdRef.current,
        content,
        type: type || 'text',
      }).then(({ error }) => {
        if (error) console.error('Failed to save message:', error.message);
      });
    }

    // Mark sent
    setTimeout(() => {
      setMessages(prev => prev.map(m => m.id === newMsg.id ? { ...m, status: 'sent' } : m));
    }, 300);
    setTimeout(() => {
      setMessages(prev => prev.map(m => m.id === newMsg.id ? { ...m, status: 'delivered' } : m));
    }, 900);
    setTimeout(() => {
      setMessages(prev => prev.map(m => m.id === newMsg.id ? { ...m, status: 'read' } : m));
    }, 1800);

    // Simulate AI or user response
    if (activeChatId === 'chat-ai') {
      setTimeout(() => {
        const aiResponse: Message = {
          id: generateId(),
          chatId: 'chat-ai',
          senderId: 'ai-assistant',
          content: AI_RESPONSES[Math.floor(Math.random() * AI_RESPONSES.length)],
          type: 'ai',
          timestamp: new Date(),
          status: 'read',
          reactions: [],
        };
        setMessages(prev => [...prev, aiResponse]);
        setChats(prev => prev.map(c =>
          c.id === 'chat-ai' ? { ...c, lastMessage: aiResponse } : c
        ));
      }, 1500 + Math.random() * 1000);
    }
  }, [activeChatId, currentUser]);

  const addReaction = useCallback((messageId: string, emoji: string) => {
    setMessages(prev => prev.map(msg => {
      if (msg.id !== messageId) return msg;
      const existingReaction = msg.reactions.find(r => r.emoji === emoji);
      if (existingReaction) {
        const hasMyReaction = existingReaction.userIds.includes('user-me');
        return {
          ...msg,
          reactions: msg.reactions.map(r =>
            r.emoji === emoji
              ? { ...r, userIds: hasMyReaction ? r.userIds.filter(id => id !== 'user-me') : [...r.userIds, 'user-me'] }
              : r
          ).filter(r => r.userIds.length > 0),
        };
      }
      return { ...msg, reactions: [...msg.reactions, { emoji, userIds: ['user-me'] }] };
    }));
  }, []);

  // ============================================================
  // USERS
  // ============================================================
  const getUserById = useCallback((id: string) => {
    if (id === 'user-me') return currentUser || undefined;
    return users.find(u => u.id === id);
  }, [users, currentUser]);

  // ============================================================
  // CALLS
  // ============================================================
  const initiateCall = useCallback((userId: string, type: 'audio' | 'video') => {
    const user = users.find(u => u.id === userId);
    if (!user) return;
    setCallState({
      isActive: true,
      isIncoming: false,
      callType: type,
      remoteUser: user,
      isMuted: false,
      isCameraOn: true,
      isScreenSharing: false,
      duration: 0,
      status: 'connecting',
    });
    // Simulate connecting
    setTimeout(() => {
      setCallState(prev => ({ ...prev, status: 'connected' }));
    }, 2000);
  }, [users]);

  const acceptCall = useCallback(() => {
    setCallState(prev => ({ ...prev, isIncoming: false, status: 'connecting' }));
    setTimeout(() => {
      setCallState(prev => ({ ...prev, status: 'connected' }));
    }, 1500);
  }, []);

  const rejectCall = useCallback(() => {
    setCallState(defaultCallState);
  }, []);

  const endCall = useCallback(() => {
    if (callState.remoteUser && callState.status === 'connected') {
      const newLog: CallLog = {
        id: generateId(),
        type: callState.callType,
        direction: callState.isIncoming ? 'incoming' : 'outgoing',
        participantIds: ['user-me', callState.remoteUser.id],
        startedAt: new Date(Date.now() - callState.duration * 1000),
        duration: callState.duration,
      };
      setCallLogs(prev => [newLog, ...prev]);
    }
    setCallState(defaultCallState);
  }, [callState]);

  const toggleMute = useCallback(() => {
    setCallState(prev => ({ ...prev, isMuted: !prev.isMuted }));
  }, []);

  const toggleCamera = useCallback(() => {
    setCallState(prev => ({ ...prev, isCameraOn: !prev.isCameraOn }));
  }, []);

  const toggleScreenShare = useCallback(() => {
    setCallState(prev => ({ ...prev, isScreenSharing: !prev.isScreenSharing }));
  }, []);

  // Mark chat as read when opened
  const handleSetActiveChatId = useCallback((id: string | null) => {
    setActiveChatId(id);
    if (id) {
      setChats(prev => prev.map(c => c.id === id ? { ...c, unreadCount: 0 } : c));
    }
  }, []);

  // ============================================================
  // NOTIFICATIONS
  // ============================================================
  const addNotification = useCallback((message: string, type: 'info' | 'success' | 'warning' = 'info') => {
    const id = generateId();
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 4000);
  }, []);

  const dismissNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  // ============================================================
  // OTP CONNECT
  // ============================================================
  const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
  const OTP_CHANNEL = 'nexus_otp_channel';

  const generateOTP = useCallback(async (): Promise<string> => {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + OTP_TTL_MS;
    const session = {
      code,
      expiresAt,
      userId: 'user-me',
      userName: currentUser?.name || 'A user',
      userAvatar: currentUser?.avatar || '',
    };
    // Store in localStorage (same-origin tabs can read this)
    localStorage.setItem(`nexus_otp_${code}`, JSON.stringify(session));
    // Broadcast to all other tabs in the same browser
    try {
      const bc = new BroadcastChannel(OTP_CHANNEL);
      bc.postMessage({ type: 'otp_created', session });
      bc.close();
    } catch (_) { /* BroadcastChannel not supported */ }
    setActiveOTP({ code, expiresAt });
    if (otpTimerRef.current) clearTimeout(otpTimerRef.current);
    otpTimerRef.current = setTimeout(() => {
      localStorage.removeItem(`nexus_otp_${code}`);
      setActiveOTP(null);
    }, OTP_TTL_MS);
    return code;
  }, [currentUser]);

  // Listen for OTP codes broadcast by other tabs and auto-complete connection
  useEffect(() => {
    let bc: BroadcastChannel | null = null;
    try {
      bc = new BroadcastChannel(OTP_CHANNEL);
      bc.onmessage = (event) => {
        const { type, session } = event.data as {
          type: string;
          session: { code: string; expiresAt: number; userId: string; userName: string; userAvatar: string; joinerName?: string };
        };
        if (type === 'otp_created') {
          // Store the incoming session so joinWithOTP can find it
          localStorage.setItem(`nexus_otp_${session.code}`, JSON.stringify(session));
        }
        if (type === 'otp_joined') {
          // Another tab joined our code – show notification and open chat
          addNotification(`${session.joinerName ?? 'Someone'} joined your chat! 🎉`, 'success');
        }
      };
    } catch (_) { /* not supported */ }
    return () => { bc?.close(); };
  }, [addNotification]);

  const joinWithOTP = useCallback(async (code: string): Promise<'joined' | 'not_found' | 'expired'> => {
    const raw = localStorage.getItem(`nexus_otp_${code}`);
    if (!raw) return 'not_found';
    const session = JSON.parse(raw) as { code: string; expiresAt: number; userId: string; userName: string; userAvatar: string };
    if (Date.now() > session.expiresAt) {
      localStorage.removeItem(`nexus_otp_${code}`);
      return 'expired';
    }

    // Add the guest user into the users list so their name appears correctly
    const guestId = `guest-${code}`;
    const guestUser: User = {
      id: guestId,
      name: session.userName,
      email: `${session.userName.toLowerCase().replace(/\s/g, '.')}@nexuschat.app`,
      avatar: session.userAvatar,
      status: 'online',
      lastSeen: new Date(),
      bio: '🔗 Connected via OTP',
    };
    setUsers(prev => prev.some(u => u.id === guestId) ? prev : [...prev, guestUser]);

    const existingChatId = `chat-otp-${code}`;
    const existingChat = chats.find(c => c.id === existingChatId);
    if (!existingChat) {
      const welcomeMsg: Message = {
        id: generateId(),
        chatId: existingChatId,
        senderId: guestId,
        content: `👋 Hey! I'm ${session.userName}. We connected using code ${code}. Say hello!`,
        type: 'text',
        timestamp: new Date(),
        status: 'read',
        reactions: [],
      };
      const newChat: Chat = {
        id: existingChatId,
        type: 'private',
        participantIds: ['user-me', guestId],
        lastMessage: welcomeMsg,
        unreadCount: 1,
        isPinned: false,
        isMuted: false,
        createdAt: new Date(),
      };
      setMessages(prev => [...prev, welcomeMsg]);
      setChats(prev => [newChat, ...prev]);
    }

    // Notify the generating tab that someone joined
    try {
      const bc = new BroadcastChannel(OTP_CHANNEL);
      bc.postMessage({ type: 'otp_joined', session: { ...session, joinerName: currentUser?.name || 'Someone' } });
      bc.close();
    } catch (_) { /* not supported */ }

    // Consume the OTP (one-time use)
    localStorage.removeItem(`nexus_otp_${code}`);
    handleSetActiveChatId(existingChatId);
    setActiveView('chats');
    addNotification(`Connected with ${session.userName}! 🎉`, 'success');
    return 'joined';
  }, [chats, currentUser, handleSetActiveChatId, setActiveView, addNotification]);

  const clearOTP = useCallback(() => {
    if (activeOTP) localStorage.removeItem(`nexus_otp_${activeOTP.code}`);
    if (otpTimerRef.current) clearTimeout(otpTimerRef.current);
    setActiveOTP(null);
  }, [activeOTP]);

  return (
    <AppContext.Provider value={{
      currentUser,
      isAuthenticated,
      login,
      signup,
      logout,
      updateProfile,
      theme,
      toggleTheme,
      activeView,
      setActiveView,
      chats,
      messages,
      activeChatId,
      setActiveChatId: handleSetActiveChatId,
      sendMessage,
      addReaction,
      typingUsers,
      users,
      getUserById,
      callState,
      initiateCall,
      acceptCall,
      rejectCall,
      endCall,
      toggleMute,
      toggleCamera,
      toggleScreenShare,
      callLogs,
      searchQuery,
      setSearchQuery,
      notifications,
      addNotification,
      dismissNotification,
      generateOTP,
      joinWithOTP,
      activeOTP,
      clearOTP,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
