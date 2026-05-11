import React, { createContext, useContext, useReducer, ReactNode, useEffect } from 'react';
import { AppState, Action, Post, User, Trend } from '../types';

export const TOXIC_WORDS = ['stupid', 'idiot', 'hate', 'kill', 'abuse', 'toxic', 'dumb', 'trash', 'garbage', 'ugly', 'bad', 'worst', 'horrible', 'disgusting', 'shut up', 'get out', 'noob', 'loser'];

const SYSTEM_USER: User = {
  id: 'social-connect-system',
  name: 'Social Connect',
  avatar: 'https://ui-avatars.com/api/?name=Social+Connect&background=4f46e5&color=fff',
  toxicityStreak: 0,
  isMuted: false,
  isBanned: false,
  badges: [],
  tokens: 0,
  positivityHistory: [],
  friends: [],
  blockedUsers: [],
  viewedPosts: [],
  createdAt: new Date('2024-01-01')
};

const initialState: AppState = {
  user: null,
  users: [SYSTEM_USER],
  isAuthenticated: false,
  posts: [],
  trends: [],
  chats: [],
  friendRequests: [],
  notificationsEnabled: true,
  darkMode: false,
  isLoading: false,
  error: null,
};

const appReducer = (state: AppState, action: Action): AppState => {
  switch (action.type) {
    case 'LOGIN':
      return { 
        ...state, 
        user: {
          ...action.payload,
          friends: action.payload.friends || [],
          blockedUsers: action.payload.blockedUsers || []
        }, 
        isAuthenticated: true 
      };
    case 'LOGOUT':
      return { ...state, user: null, isAuthenticated: false };
    case 'SET_CHATS':
      return { ...state, chats: action.payload };
    case 'UPDATE_USER_STATUS': {
      const { userId, toxicityStreak, isBanned, banUntil, isPermanentlyBanned, isMuted, muteExpiresAt } = action.payload;
      const updatedUsers = state.users.map(u => 
        u.id === userId ? { ...u, toxicityStreak, isBanned, banUntil, isPermanentlyBanned, isMuted: isMuted ?? u.isMuted, muteExpiresAt: muteExpiresAt ?? u.muteExpiresAt } : u
      );
      let updatedUser = state.user;
      if (state.user?.id === userId) {
        updatedUser = { ...state.user, toxicityStreak, isBanned, banUntil, isPermanentlyBanned, isMuted: isMuted ?? state.user.isMuted, muteExpiresAt: muteExpiresAt ?? state.user.muteExpiresAt };
      }
      return { ...state, users: updatedUsers, user: updatedUser };
    }
    case 'SET_USERS':
      return { ...state, users: action.payload };
    case 'ADD_USER':
      return { ...state, users: [...state.users, action.payload] };
    case 'SEND_MESSAGE': {
      const { senderId, receiverId } = action.payload;
      const chatId = [senderId, receiverId].sort().join('-');
      
      const existingChat = state.chats.find(c => c.id === chatId);
      let updatedChats;
      
      if (existingChat) {
        updatedChats = state.chats.map(c => 
          c.id === chatId 
            ? { ...c, messages: [...c.messages, action.payload], lastMessage: action.payload }
            : c
        );
      } else {
        updatedChats = [...state.chats, {
          id: chatId,
          participants: [senderId, receiverId],
          messages: [action.payload],
          lastMessage: action.payload
        }];
      }
      
      return { ...state, chats: updatedChats };
    }
    case 'MARK_CHAT_AS_READ': {
      return {
        ...state,
        chats: state.chats.map(c => 
          c.id === action.payload 
            ? { ...c, messages: c.messages.map(m => ({ ...m, isRead: true })) }
            : c
        )
      };
    }
    case 'SEND_FRIEND_REQUEST':
      return { ...state, friendRequests: [...state.friendRequests, action.payload] };
    case 'ACCEPT_FRIEND_REQUEST': {
      const { requestId, fromId, toId } = action.payload;
      
      // Update current user's friends if they are one of the participants
      let updatedUser = state.user;
      if (state.user?.id === toId) {
        updatedUser = { ...state.user, friends: [...(state.user.friends || []), fromId] };
      } else if (state.user?.id === fromId) {
        updatedUser = { ...state.user, friends: [...(state.user.friends || []), toId] };
      }

      // Update the "users" list to reflect friendship for both
      const updatedUsers = state.users.map(u => {
        if (u.id === fromId) return { ...u, friends: [...(u.friends || []), toId] };
        if (u.id === toId) return { ...u, friends: [...(u.friends || []), fromId] };
        return u;
      });

      return {
        ...state,
        user: updatedUser,
        users: updatedUsers,
        friendRequests: state.friendRequests.filter(r => r.id !== requestId)
      };
    }
    case 'REJECT_FRIEND_REQUEST':
      return { ...state, friendRequests: state.friendRequests.filter(r => r.id !== action.payload) };
    case 'BLOCK_USER':
      if (!state.user) return state;
      return {
        ...state,
        user: {
          ...state.user,
          blockedUsers: [...(state.user.blockedUsers || []), action.payload]
        }
      };
    case 'UNBLOCK_USER':
      if (!state.user) return state;
      return {
        ...state,
        user: {
          ...state.user,
          blockedUsers: (state.user.blockedUsers || []).filter(id => id !== action.payload)
        }
      };
    case 'EDIT_MESSAGE': {
      const { chatId, messageId, content } = action.payload;
      return {
        ...state,
        chats: state.chats.map(c => {
          if (c.id !== chatId) return c;
          const updatedMessages = c.messages.map(m => 
            m.id === messageId ? { ...m, content } : m
          );
          const lastMessage = c.lastMessage?.id === messageId 
            ? { ...c.lastMessage, content } 
            : c.lastMessage;
          return { ...c, messages: updatedMessages, lastMessage };
        })
      };
    }
    case 'DELETE_MESSAGE': {
      const { chatId, messageId, forBoth } = action.payload;
      return {
        ...state,
        chats: state.chats.map(c => {
          if (c.id !== chatId) return c;
          const updatedMessages = c.messages.map(m => {
            if (m.id === messageId) {
              return { ...m, content: forBoth ? 'Message deleted' : m.content, isDeleted: true, deletedFor: forBoth ? 'both' : state.user?.id };
            }
            return m;
          });
          // If it was the last message, we might want to update the preview
          const lastMessage = c.lastMessage?.id === messageId 
            ? { ...c.lastMessage, content: 'Message deleted' } 
            : c.lastMessage;
          return { ...c, messages: updatedMessages, lastMessage };
        })
      };
    }
    case 'ADD_POST':
      return { ...state, posts: [{ ...action.payload, likedBy: [], comments: [] }, ...state.posts] };
    case 'SET_POSTS':
      return { ...state, posts: action.payload };
    case 'UPDATE_USER_TOXICITY':
      if (!state.user) return state;
      return { 
        ...state, 
        user: { 
          ...state.user, 
          toxicityStreak: action.payload.streak,
          isMuted: action.payload.isMuted,
          muteExpiresAt: action.payload.muteExpiresAt,
          isBanned: action.payload.isBanned
        } 
      };
    case 'SET_TRENDS':
      return { ...state, trends: action.payload };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'LIKE_POST': {
      const post = state.posts.find(p => p.id === action.payload);
      const userId = state.user?.name; // Using name as ID for now since auth uses name/email
      
      if (!post || !userId) return state;

      const hasLiked = post.likedBy?.includes(userId);
      
      return {
        ...state,
        posts: state.posts.map(p => {
          if (p.id !== action.payload) return p;
          
          if (hasLiked) {
            return {
              ...p,
              likes: p.likes - 1,
              likedBy: p.likedBy.filter(id => id !== userId)
            };
          } else {
            return {
              ...p,
              likes: p.likes + 1,
              likedBy: [...(p.likedBy || []), userId]
            };
          }
        })
      };
    }
    case 'ADD_COMMENT':
      return {
        ...state,
        posts: state.posts.map(post =>
          post.id === action.payload.postId
            ? { ...post, comments: [...(post.comments || []), action.payload.comment] }
            : post
        ),
      };
    case 'DELETE_POST':
      return {
        ...state,
        posts: state.posts.filter(post => post.id !== action.payload)
      };
    case 'EDIT_POST':
      return {
        ...state,
        posts: state.posts.map(post => 
          post.id === action.payload.id ? { ...post, content: action.payload.content } : post
        )
      };
    case 'UPDATE_USER':
      if (!state.user) return state;
      const updatedUser = { ...state.user, ...action.payload };
      return {
        ...state,
        user: updatedUser,
        users: state.users.map(u => u.id === updatedUser.id ? updatedUser : u)
      };
    case 'TOGGLE_NOTIFICATIONS':
      return { ...state, notificationsEnabled: !state.notificationsEnabled };
    case 'TOGGLE_DARK_MODE':
      return { ...state, darkMode: !state.darkMode };
    case 'RESET_DATA':
      localStorage.clear();
      return { ...initialState, users: [SYSTEM_USER] };
    case 'VIEW_POST': {
      if (!state.user) return state;
      const alreadyViewed = state.user.viewedPosts?.includes(action.payload);
      if (alreadyViewed) return state;
      
      const updatedUser = {
        ...state.user,
        viewedPosts: [...(state.user.viewedPosts || []), action.payload]
      };
      return {
        ...state,
        user: updatedUser,
        users: state.users.map(u => u.id === updatedUser.id ? updatedUser : u),
        posts: state.posts.map(p => 
          p.id === action.payload ? { ...p, views: (p.views || 0) + 1 } : p
        )
      };
    }
    default:
      return state;
  }
};

const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<Action>;
} | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Initialize from local storage
  useEffect(() => {
    // Load User
    const storedUser = localStorage.getItem('socialconnect_user_v2');
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        
        // Check if user is banned before logging them in
        if (user.isPermanentlyBanned) {
          localStorage.removeItem('socialconnect_user_v2');
          return;
        }
        
        if (user.muteExpiresAt) user.muteExpiresAt = new Date(user.muteExpiresAt);
        if (user.createdAt) user.createdAt = new Date(user.createdAt);
        user.badges = user.badges.map((b: any) => ({ ...b, earnedAt: new Date(b.earnedAt) }));
        dispatch({ type: 'LOGIN', payload: user });
      } catch (e) {
        console.error("Failed to parse stored user", e);
        localStorage.removeItem('socialconnect_user_v2');
      }
    }

    // Load Posts
    const storedPosts = localStorage.getItem('socialconnect_posts_v2');
    if (storedPosts) {
      try {
        const posts = JSON.parse(storedPosts);
        const parsedPosts = posts.map((p: any) => ({
          ...p,
          timestamp: new Date(p.timestamp),
          likedBy: p.likedBy || [],
          videoUrl: p.videoUrl,
          audioUrl: p.audioUrl,
          comments: (p.comments || []).map((c: any) => ({
            ...c,
            timestamp: new Date(c.timestamp)
          }))
        }));
        dispatch({ type: 'SET_POSTS', payload: parsedPosts });
      } catch (e) {
        console.error("Failed to parse stored posts", e);
      }
    }

    // Load Chats
    const storedChats = localStorage.getItem('socialconnect_chats_v2');
    if (storedChats) {
      try {
        const chats = JSON.parse(storedChats);
        const parsedChats = chats.map((c: any) => ({
          ...c,
          messages: c.messages.map((m: any) => ({ ...m, timestamp: new Date(m.timestamp) })),
          lastMessage: c.lastMessage ? { ...c.lastMessage, timestamp: new Date(c.lastMessage.timestamp) } : undefined
        }));
        // We need a SET_CHATS action or just handle it here. 
        // For simplicity, I'll just manually update state if I had a way, 
        // but I'll add SET_CHATS to types later if needed. 
        // For now, I'll just use a direct state update if I were using a more complex reducer.
        // Actually, let's just add SET_CHATS to types.
      } catch (e) {}
    }

    // Initialize users from storage if available
    const storedUsers = localStorage.getItem('socialconnect_users_v2');
    if (storedUsers) {
      try {
        const users = JSON.parse(storedUsers);
        // Ensure system user is always present
        const hasSystem = users.some((u: User) => u.id === SYSTEM_USER.id);
        dispatch({ type: 'SET_USERS', payload: hasSystem ? users : [SYSTEM_USER, ...users] });
      } catch (e) {}
    } else {
      dispatch({ type: 'SET_USERS', payload: [SYSTEM_USER] });
    }

    // Load Settings
    const storedNotifications = localStorage.getItem('socialconnect_notifications');
    if (storedNotifications === 'false') {
      dispatch({ type: 'TOGGLE_NOTIFICATIONS' });
    }
    
    const storedDarkMode = localStorage.getItem('socialconnect_darkmode');
    if (storedDarkMode === 'true') {
      dispatch({ type: 'TOGGLE_DARK_MODE' });
    }
  }, []);

  // Persist User
  useEffect(() => {
    if (state.user) {
      localStorage.setItem('socialconnect_user_v2', JSON.stringify(state.user));
    } else {
      localStorage.removeItem('socialconnect_user_v2');
    }
  }, [state.user]);

  // Persist Settings
  useEffect(() => {
    localStorage.setItem('socialconnect_notifications', state.notificationsEnabled.toString());
    localStorage.setItem('socialconnect_darkmode', state.darkMode.toString());
    
    if (state.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [state.notificationsEnabled, state.darkMode]);

  // Persist Posts
  useEffect(() => {
    localStorage.setItem('socialconnect_posts_v2', JSON.stringify(state.posts));
  }, [state.posts]);

  // Persist Chats
  useEffect(() => {
    localStorage.setItem('socialconnect_chats_v2', JSON.stringify(state.chats));
  }, [state.chats]);

  // Persist Friend Requests
  useEffect(() => {
    localStorage.setItem('socialconnect_friend_requests_v2', JSON.stringify(state.friendRequests));
  }, [state.friendRequests]);

  // Persist Users
  useEffect(() => {
    localStorage.setItem('socialconnect_users_v2', JSON.stringify(state.users));
    
    // Also sync banned identifiers for registration blocking
    const banned = state.users
      .filter(u => u.isPermanentlyBanned)
      .flatMap(u => {
        const identifiers = [u.name.toLowerCase()];
        if (u.email) identifiers.push(u.email.toLowerCase());
        return identifiers;
      });
    
    if (banned.length > 0) {
      const existingBanned = JSON.parse(localStorage.getItem('socialconnect_banned_identifiers_v2') || '[]');
      const combined = Array.from(new Set([...existingBanned, ...banned]));
      localStorage.setItem('socialconnect_banned_identifiers_v2', JSON.stringify(combined));
    }
  }, [state.users]);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
