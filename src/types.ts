export type Sentiment = 'positive' | 'neutral' | 'negative';

export interface Comment {
  id: string;
  author: string;
  content: string;
  timestamp: Date;
}

export interface Post {
  id: string;
  content: string;
  author: string;
  timestamp: Date;
  sentiment: Sentiment;
  toxicityScore: number;
  imageUrl?: string;
  videoUrl?: string;
  audioUrl?: string;
  likes: number;
  likedBy: string[];
  views: number;
  comments: Comment[];
}

export interface Badge {
  id: string;
  name: string;
  icon: string;
  description: string;
  earnedAt: Date;
}

export interface PositivityMetric {
  date: string;
  score: number; // 0-100
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  timestamp: Date;
  isRead: boolean;
  isDeleted?: boolean;
  deletedFor?: string | 'both';
}

export interface Chat {
  id: string;
  participants: string[]; // User IDs
  lastMessage?: Message;
  messages: Message[];
}

export interface FriendRequest {
  id: string;
  fromId: string;
  toId: string;
  status: 'pending' | 'accepted' | 'rejected';
  timestamp: Date;
}

export interface User {
  id: string;
  name: string;
  avatar: string;
  toxicityStreak: number;
  isMuted: boolean;
  muteExpiresAt?: Date;
  isBanned: boolean;
  banUntil?: Date;
  isPermanentlyBanned?: boolean;
  badges: Badge[];
  tokens: number;
  positivityHistory: PositivityMetric[];
  friends: string[]; // User IDs
  blockedUsers: string[]; // User IDs
  viewedPosts: string[]; // Post IDs
  bio?: string;
  bannerColor?: string;
  bannerImage?: string;
  email?: string;
  password?: string;
  createdAt?: Date;
}

export interface Trend {
  topic: string;
  sentimentScore: number; // -1 to 1
  volume: number;
}

export interface AppState {
  user: User | null;
  users: User[]; // All users in the "World"
  isAuthenticated: boolean;
  posts: Post[];
  trends: Trend[];
  chats: Chat[];
  friendRequests: FriendRequest[];
  notificationsEnabled: boolean;
  darkMode: boolean;
  isLoading: boolean;
  error: string | null;
}

export type Action =
  | { type: 'ADD_POST'; payload: Post }
  | { type: 'SET_POSTS'; payload: Post[] }
  | { type: 'UPDATE_USER_TOXICITY'; payload: { streak: number; isMuted: boolean; muteExpiresAt?: Date; isBanned: boolean } }
  | { type: 'SET_TRENDS'; payload: Trend[] }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'LIKE_POST'; payload: string }
  | { type: 'ADD_COMMENT'; payload: { postId: string; comment: Comment } }
  | { type: 'DELETE_POST'; payload: string }
  | { type: 'EDIT_POST'; payload: { id: string; content: string } }
  | { type: 'LOGIN'; payload: User }
  | { type: 'LOGOUT' }
  | { type: 'UPDATE_USER_STATUS'; payload: { userId: string; toxicityStreak: number; isBanned: boolean; banUntil?: Date; isPermanentlyBanned?: boolean; isMuted?: boolean; muteExpiresAt?: Date } }
  | { type: 'SET_USERS'; payload: User[] }
  | { type: 'ADD_USER'; payload: User }
  | { type: 'SET_CHATS'; payload: Chat[] }
  | { type: 'SEND_MESSAGE'; payload: Message }
  | { type: 'MARK_CHAT_AS_READ'; payload: string }
  | { type: 'SEND_FRIEND_REQUEST'; payload: FriendRequest }
  | { type: 'ACCEPT_FRIEND_REQUEST'; payload: { requestId: string; fromId: string; toId: string } }
  | { type: 'REJECT_FRIEND_REQUEST'; payload: string }
  | { type: 'BLOCK_USER'; payload: string }
  | { type: 'UNBLOCK_USER'; payload: string }
  | { type: 'EDIT_MESSAGE'; payload: { chatId: string; messageId: string; content: string } }
  | { type: 'DELETE_MESSAGE'; payload: { chatId: string; messageId: string; forBoth: boolean } }
  | { type: 'UPDATE_USER'; payload: Partial<User> }
  | { type: 'TOGGLE_NOTIFICATIONS' }
  | { type: 'TOGGLE_DARK_MODE' }
  | { type: 'RESET_DATA' }
  | { type: 'VIEW_POST'; payload: string };
