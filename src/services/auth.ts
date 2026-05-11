import { User } from '../types';

const USERS_STORAGE_KEY = 'socialconnect_users_v2';
const BANNED_IDENTIFIERS_KEY = 'socialconnect_banned_identifiers_v2';

export const registerUser = (username: string, email: string, password: string): User => {
  const users = JSON.parse(localStorage.getItem(USERS_STORAGE_KEY) || '[]');
  const bannedIdentifiers = JSON.parse(localStorage.getItem(BANNED_IDENTIFIERS_KEY) || '[]');
  
  const cleanUsername = username.trim();
  const cleanEmail = email.trim();
  const cleanPassword = password; // Don't trim password, spaces might be intentional

  // Check against banned identifiers list first
  if (bannedIdentifiers.includes(cleanEmail.toLowerCase()) || bannedIdentifiers.includes(cleanUsername.toLowerCase())) {
    throw new Error('ACCOUNT_BANNED');
  }

  // Validation
  if (cleanPassword.length < 6) {
    throw new Error('Password must be at least 6 characters long');
  }

  if (cleanUsername.length < 3) {
    throw new Error('Username must be at least 3 characters long');
  }

  // Check if email already exists (case-insensitive)
  const existingByEmail = users.find((u: any) => u.email && u.email.toLowerCase() === cleanEmail.toLowerCase());
  if (existingByEmail) {
    if (existingByEmail.isPermanentlyBanned || bannedIdentifiers.includes(cleanEmail.toLowerCase())) {
      throw new Error('ACCOUNT_BANNED');
    }
    if (existingByEmail.isBanned && existingByEmail.banUntil && new Date(existingByEmail.banUntil) > new Date()) {
      const waitTime = Math.ceil((new Date(existingByEmail.banUntil).getTime() - new Date().getTime()) / 60000);
      throw new Error(`This email is associated with a temporarily banned account. Please wait ${waitTime} more minutes.`);
    }
    throw new Error('User with this email already exists');
  }

  // Check if username already exists (case-insensitive)
  const existingByName = users.find((u: any) => u.name && u.name.toLowerCase() === cleanUsername.toLowerCase());
  if (existingByName) {
    if (existingByName.isPermanentlyBanned || bannedIdentifiers.includes(cleanUsername.toLowerCase())) {
      throw new Error('ACCOUNT_BANNED');
    }
    if (existingByName.isBanned && existingByName.banUntil && new Date(existingByName.banUntil) > new Date()) {
      const waitTime = Math.ceil((new Date(existingByName.banUntil).getTime() - new Date().getTime()) / 60000);
      throw new Error(`This username is associated with a temporarily banned account. Please wait ${waitTime} more minutes.`);
    }
    throw new Error('Username is already taken. Please choose another one.');
  }

  const newUser: User = {
    id: 'user-' + Date.now(),
    name: cleanUsername,
    avatar: '', 
    toxicityStreak: 0,
    isMuted: false,
    isBanned: false,
    badges: [
      { id: '1', name: 'Newcomer', icon: '👋', description: 'Joined the community', earnedAt: new Date() }
    ],
    tokens: 100,
    positivityHistory: [],
    friends: [],
    blockedUsers: [],
    viewedPosts: [],
    email: cleanEmail,
    password: cleanPassword,
    createdAt: new Date()
  };

  // Save user
  users.push(newUser);
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));

  return newUser;
};

export const loginUser = (identifier: string, password: string): User => {
  const users = JSON.parse(localStorage.getItem(USERS_STORAGE_KEY) || '[]');
  
  const cleanIdentifier = identifier.trim().toLowerCase();
  
  const user = users.find((u: any) => 
    ((u.email && u.email.toLowerCase() === cleanIdentifier) || (u.name && u.name.toLowerCase() === cleanIdentifier)) && 
    u.password === password
  );
  
  if (!user) {
    throw new Error('Invalid username/email or password');
  }

  const bannedIdentifiers = JSON.parse(localStorage.getItem(BANNED_IDENTIFIERS_KEY) || '[]');
  if (user.isPermanentlyBanned || bannedIdentifiers.includes(user.email?.toLowerCase()) || bannedIdentifiers.includes(user.name?.toLowerCase())) {
    throw new Error('ACCOUNT_BANNED');
  }

  const { password: _, ...safeUser } = user;
  return safeUser as User;
};
