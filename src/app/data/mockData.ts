// ============================================================
// MOCK DATA - In production, replace with real API calls
// ============================================================

export type UserStatus = 'online' | 'offline' | 'away' | 'busy';
export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read';
export type MessageType = 'text' | 'image' | 'file' | 'voice' | 'system' | 'ai';
export type ChatType = 'private' | 'group';

export interface Reaction {
  emoji: string;
  userIds: string[];
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  content: string;
  type: MessageType;
  timestamp: Date;
  status: MessageStatus;
  reactions: Reaction[];
  replyToId?: string;
  fileUrl?: string;
  fileName?: string;
  fileSize?: string;
  duration?: number; // for voice messages in seconds
  isEdited?: boolean;
}

export interface Chat {
  id: string;
  type: ChatType;
  name?: string;
  avatar?: string;
  participantIds: string[];
  lastMessage?: Message;
  unreadCount: number;
  isPinned: boolean;
  isMuted: boolean;
  createdAt: Date;
  description?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  status: UserStatus;
  lastSeen: Date;
  bio: string;
  phone?: string;
}

export interface CallLog {
  id: string;
  type: 'audio' | 'video';
  direction: 'incoming' | 'outgoing' | 'missed';
  participantIds: string[];
  startedAt: Date;
  duration?: number; // seconds
}

// ============================================================
// USERS DATA
// ============================================================
export const MOCK_USERS: User[] = [
  {
    id: 'user-me',
    name: 'You',
    email: '',
    avatar: '',
    status: 'online',
    lastSeen: new Date(),
    bio: '',
  },
  {
    id: 'ai-assistant',
    name: 'Nexus AI',
    email: 'ai@nexuschat.app',
    avatar: '',
    status: 'online',
    lastSeen: new Date(),
    bio: 'Your intelligent AI assistant powered by Nexus AI',
  },
];

// ============================================================
// MESSAGES DATA
// ============================================================
export const MOCK_MESSAGES: Message[] = [
  // AI Chat welcome message
  { id: 'msg-ai-1', chatId: 'chat-ai', senderId: 'ai-assistant', content: "Hello! I'm Nexus AI, your intelligent assistant. How can I help you today?", type: 'ai', timestamp: new Date(), status: 'read', reactions: [] },
];

// ============================================================
// CHATS DATA
// ============================================================
export const MOCK_CHATS: Chat[] = [
  {
    id: 'chat-ai',
    type: 'private',
    participantIds: ['user-me', 'ai-assistant'],
    lastMessage: MOCK_MESSAGES.find(m => m.id === 'msg-ai-1'),
    unreadCount: 0,
    isPinned: true,
    isMuted: false,
    createdAt: new Date(),
  },
];

// ============================================================
// CALL LOGS DATA
// ============================================================
export const MOCK_CALL_LOGS: CallLog[] = [];

// ============================================================
// EMOJI DATA
// ============================================================
export const EMOJI_CATEGORIES = {
  'Smileys': ['😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🥰', '😍', '🤩', '😘', '😗', '😙', '😚', '😋', '😛', '😜', '🤪', '😝', '🤑', '🤗', '🤭', '🤫', '🤔', '🤐', '🤨', '😐', '😑', '😶', '😏', '😒', '🙄', '😬', '🤥', '😔', '😪', '🤤', '😴', '😷', '🤒', '🤕', '🤢', '🤮', '🤧', '🥵', '🥶', '😱', '😨', '😰', '😥', '😓'],
  'People': ['👋', '🤚', '🖐', '✋', '🖖', '👌', '🤌', '✌️', '🤞', '🤟', '🤘', '🤙', '👈', '👉', '👆', '🖕', '👇', '☝️', '👍', '👎', '✊', '👊', '🤛', '🤜', '👏', '🙌', '👐', '🤲', '🙏', '💪', '🦵', '🦶', '👂', '🦻', '👃', '🫀', '🫁', '🧠', '🦷', '🦴', '👀', '👁', '👅', '👄'],
  'Nature': ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐻‍❄️', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔', '🐧', '🐦', '🦆', '🦅', '🦉', '🦇', '🐺', '🐗', '🐴', '🦄', '🐝', '🐛', '🦋', '🐌', '🐞', '🌸', '🌺', '🌻', '🌹', '🍀', '🌿', '🍃', '🌱'],
  'Food': ['🍎', '🍊', '🍋', '🍇', '🍓', '🫐', '🍈', '🍒', '🍑', '🥭', '🍍', '🥥', '🥝', '🍅', '🍆', '🥑', '🥦', '🌽', '🍕', '🍔', '🌮', '🌯', '🍜', '🍣', '🍱', '🍩', '🍪', '🎂', '🍰', '☕', '🍵', '🧋', '🍺', '🥂'],
  'Activities': ['⚽', '🏀', '🏈', '⚾', '🥎', '🏐', '🏉', '🎾', '🥏', '🏓', '🏸', '🥊', '🥋', '🎯', '🏹', '🎣', '🤿', '🎽', '🛹', '🛷', '⛸', '🏋️', '🤸', '⛹️', '🏊', '🚴', '🧗', '🏇', '🏆', '🥇', '🥈', '🥉'],
  'Objects': ['💻', '🖥', '📱', '⌨️', '🖱', '🖨', '🖲', '💾', '💿', '📷', '📸', '📹', '🎬', '📺', '📻', '🎙', '📡', '🔋', '💡', '🔦', '🕯', '📕', '📗', '📘', '📙', '📚', '📝', '✏️', '🔧', '🔨', '⚙️', '🔑', '🔒', '🔓', '🏠', '🚗', '✈️', '🚀'],
  'Symbols': ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔', '❣️', '💕', '💞', '💓', '💗', '💖', '💘', '💝', '✨', '⭐', '🌟', '💫', '⚡', '🔥', '💥', '🎉', '🎊', '🎈', '🎁', '🏳️', '🏴', '🚩', '✅', '❌', '⭕', '🔴', '🟡', '🟢', '🔵'],
};

// ============================================================
// AI RESPONSES
// ============================================================
export const AI_RESPONSES = [
  "I understand what you're asking. Let me think about this carefully...\n\nBased on best practices, I'd recommend approaching this step by step. First, consider the core requirements, then build incrementally. Would you like me to elaborate on any specific aspect?",
  "Great question! Here's a comprehensive breakdown:\n\n**Key Points:**\n• Start with a clear problem definition\n• Break down complex tasks into smaller steps\n• Iterate and refine based on feedback\n• Document as you go\n\nIs there a specific part you'd like me to dive deeper into?",
  "Absolutely! I can help with that. Here's my analysis:\n\nThis involves several considerations. From a technical standpoint, you'll want to ensure scalability and maintainability. From a user experience perspective, simplicity is key. \n\nWould you like specific code examples or a more conceptual explanation?",
  "Interesting! Let me provide a detailed response:\n\n1. **Understand the context** - Every situation is unique\n2. **Apply relevant principles** - Use proven patterns\n3. **Consider edge cases** - Think about what could go wrong\n4. **Test thoroughly** - Verify your solution works\n\nFeel free to ask follow-up questions! 🎯",
  "I've processed your request. Here's what I recommend:\n\nThe optimal approach would be to start simple and add complexity as needed. This follows the principle of progressive enhancement. \n\n✅ Keep it simple initially\n✅ Add features incrementally  \n✅ Gather feedback early\n✅ Optimize based on real usage\n\nShall I provide more specific guidance?",
];

// ============================================================
// UTILITY FUNCTIONS
// ============================================================
export function formatMessageTime(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  if (days < 7) return date.toLocaleDateString([], { weekday: 'short' });
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

export function formatCallDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

export function getOtherParticipant(chat: Chat, currentUserId: string, users: User[]): User | undefined {
  const otherId = chat.participantIds.find(id => id !== currentUserId);
  return users.find(u => u.id === otherId);
}

export function getChatDisplayName(chat: Chat, currentUserId: string, users: User[]): string {
  if (chat.type === 'group') return chat.name || 'Group Chat';
  const other = getOtherParticipant(chat, currentUserId, users);
  return other?.name || 'Unknown User';
}

export function getChatAvatar(chat: Chat, currentUserId: string, users: User[]): string {
  if (chat.type === 'group') return chat.avatar || '';
  const other = getOtherParticipant(chat, currentUserId, users);
  return other?.avatar || '';
}

export function getStatusColor(status: UserStatus): string {
  switch (status) {
    case 'online': return 'bg-green-500';
    case 'away': return 'bg-yellow-500';
    case 'busy': return 'bg-red-500';
    case 'offline': return 'bg-gray-400';
    default: return 'bg-gray-400';
  }
}

export function getStatusText(status: UserStatus): string {
  switch (status) {
    case 'online': return 'Online';
    case 'away': return 'Away';
    case 'busy': return 'Busy';
    case 'offline': return 'Offline';
    default: return 'Unknown';
  }
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
