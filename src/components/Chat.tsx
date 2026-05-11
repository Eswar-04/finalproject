import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { Send, Smile, User as UserIcon, Search, ArrowLeft, Globe, Users, UserPlus, Check, X, Clock, UserCheck, Ban, MoreVertical, Edit2, Trash2, AlertTriangle } from 'lucide-react';
import { Message, User, FriendRequest } from '../types';
import { checkToxicity, getToxicityPenalty, censorText } from '../utils/toxicity';
import { censorTextAI } from '../services/gemini';
import { format } from 'date-fns';
import clsx from 'clsx';

export const Chat = () => {
  const { state, dispatch } = useApp();
  const navigate = useNavigate();
  const { user, users, chats, friendRequests } = state;
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [messageText, setMessageText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [activeTab, setActiveTab] = useState<'friends' | 'world'>('friends');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [deletingMessageId, setDeletingMessageId] = useState<string | null>(null);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const selectedUser = users.find(u => u.id === selectedUserId);
  const isFriend = user && selectedUserId ? user.friends?.includes(selectedUserId) : false;
  const chatId = user && selectedUserId ? [user.id, selectedUserId].sort().join('-') : null;
  const currentChat = chats.find(c => c.id === chatId);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
    // Mark as read when selected
    if (chatId && currentChat?.messages.some(m => m.receiverId === user.id && !m.isRead)) {
      dispatch({ type: 'MARK_CHAT_AS_READ', payload: chatId });
    }
  }, [currentChat?.messages, chatId, user.id, dispatch]);

  const isBlocked = user.blockedUsers?.includes(selectedUserId || '');
  const isCurrentUserBanned = user?.isPermanentlyBanned || (user?.isBanned && user?.banUntil && new Date(user.banUntil) > new Date());
  const isCurrentUserMuted = user?.isMuted && user?.muteExpiresAt && new Date(user.muteExpiresAt) > new Date();
  const isRestricted = isCurrentUserBanned || isCurrentUserMuted;

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() || !user || !selectedUserId || isBlocked || isRestricted) return;

    setIsAnalyzing(true);
    setChatError(null);

    try {
      // Use AI for comprehensive multilingual censorship and toxicity detection
      const { censoredText, isToxic } = await censorTextAI(messageText);
      let finalMessageText = censoredText;

      if (isToxic) {
        setChatError("Message blocked: Please maintain a positive environment and avoid using inappropriate language.");
        
        const penalty = getToxicityPenalty(user.toxicityStreak || 0);
        dispatch({ 
          type: 'UPDATE_USER_STATUS', 
          payload: { 
            userId: user.id, 
            toxicityStreak: penalty.newStreak, 
            isBanned: penalty.isBanned, 
            banUntil: penalty.banUntil, 
            isPermanentlyBanned: penalty.isPermanentlyBanned,
            isMuted: penalty.isMuted,
            muteExpiresAt: penalty.muteExpiresAt
          } 
        });

        if (penalty.systemMessage) {
          const systemMsg: Message = {
            id: `sys-${Date.now()}`,
            senderId: 'social-connect-system',
            receiverId: user.id,
            content: penalty.systemMessage,
            timestamp: new Date(),
            isRead: false
          };
          dispatch({ type: 'SEND_MESSAGE', payload: systemMsg });
        }
        
        if (state.notificationsEnabled || penalty.newStreak === 3) {
          if (penalty.isPermanentlyBanned) {
            alert(`CRITICAL: Your account has been PERMANENTLY BANNED due to reaching a toxicity streak of 10. You will now be logged out and your access is revoked.`);
          } else if (penalty.isBanned && penalty.banUntil) {
            alert(`TEMPORARY BAN: Your account has been banned for 10 minutes due to reaching a toxicity streak of 5. You will now be logged out.`);
          } else if (penalty.newStreak === 3) {
            alert(`ALERT: Your toxicity streak has reached 3. A formal warning has been sent to your messages from SocialConnect.`);
          } else {
            alert(`Warning: Your message was flagged as toxic. Your toxicity streak is now ${penalty.newStreak}.`);
          }
        }
        setIsAnalyzing(false);
        return;
      }

      if (editingMessageId) {
        dispatch({ 
          type: 'EDIT_MESSAGE', 
          payload: { chatId: chatId!, messageId: editingMessageId, content: finalMessageText } 
        });
        setEditingMessageId(null);
      } else {
        const newMessage: Message = {
          id: Date.now().toString(),
          senderId: user.id,
          receiverId: selectedUserId,
          content: finalMessageText,
          timestamp: new Date(),
          isRead: false
        };
        dispatch({ type: 'SEND_MESSAGE', payload: newMessage });
      }
      setMessageText('');
    } catch (error) {
      console.error("Failed to send message", error);
      setChatError("Something went wrong. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAddFriend = (targetUser: User) => {
    if (!user) return;
    const request: FriendRequest = {
      id: Date.now().toString(),
      fromId: user.id,
      toId: targetUser.id,
      status: 'pending',
      timestamp: new Date()
    };
    dispatch({ type: 'SEND_FRIEND_REQUEST', payload: request });
  };

  const handleAcceptRequest = (request: FriendRequest) => {
    dispatch({ 
      type: 'ACCEPT_FRIEND_REQUEST', 
      payload: { requestId: request.id, fromId: request.fromId, toId: request.toId } 
    });
  };

  const handleRejectRequest = (requestId: string) => {
    dispatch({ type: 'REJECT_FRIEND_REQUEST', payload: requestId });
  };

  const getRequestStatus = (targetUserId: string) => {
    if (!user) return null;
    const sent = friendRequests.find(r => r.fromId === user.id && r.toId === targetUserId);
    if (sent) return 'sent';
    const received = friendRequests.find(r => r.toId === user.id && r.fromId === targetUserId);
    if (received) return 'received';
    return null;
  };

  const addEmoji = (emoji: string) => {
    setMessageText(prev => prev + emoji);
  };

  const emojiGroups = [
    ['😊', '😂', '❤️', '👍'],
    ['🔥', '🙌', '✨', '🎉'],
    ['🤔', '😎', '😢', '😍'],
    ['🥳', '🤩', '👋', '💯']
  ];

  // Filter users based on active tab and search query
  const filteredUsers = users.filter(u => {
    if (u.id === user?.id) return false;
    const isFriend = user?.friends?.includes(u.id);
    const isSystem = u.id === 'social-connect-system';
    const isBlocked = user?.blockedUsers?.includes(u.id);
    const matchesSearch = (u.name || '').toLowerCase().includes((searchQuery || '').toLowerCase());

    if (isBlocked) return false; // Never show blocked users in either tab

    if (activeTab === 'friends') {
      return (isFriend || isSystem) && matchesSearch;
    } else {
      // World tab: show everyone EXCEPT friends and system
      return !isFriend && !isSystem && matchesSearch;
    }
  }).sort((a, b) => {
    const chatIdA = [user.id, a.id].sort().join('-');
    const chatIdB = [user.id, b.id].sort().join('-');
    const chatA = chats.find(c => c.id === chatIdA);
    const chatB = chats.find(c => c.id === chatIdB);
    
    const timeA = chatA?.lastMessage ? new Date(chatA.lastMessage.timestamp).getTime() : 0;
    const timeB = chatB?.lastMessage ? new Date(chatB.lastMessage.timestamp).getTime() : 0;
    
    return timeB - timeA;
  });

  const incomingRequests = friendRequests.filter(r => r.toId === user?.id && r.status === 'pending');

  // Calculate unread counts for tabs
  const getUnreadCount = (tab: 'friends' | 'world') => {
    if (tab === 'world') return 0; // User requested notify only in friends
    return users.filter(u => {
      if (u.id === user.id) return false;
      const isFriend = user.friends?.includes(u.id);
      const isSystem = u.id === 'social-connect-system';
      if (tab === 'friends' && !(isFriend || isSystem)) return false;
      
      const chatId = [user.id, u.id].sort().join('-');
      const chat = chats.find(c => c.id === chatId);
      return chat?.messages.some(m => m.receiverId === user.id && !m.isRead);
    }).length;
  };

  const friendsUnread = getUnreadCount('friends');
  const worldUnread = getUnreadCount('world');

  if (!user) return null;

  return (
    <div className="fixed inset-0 z-50 bg-background flex overflow-hidden transition-colors duration-300">
      {/* Sidebar */}
      <div className={clsx(
        "w-full md:w-96 border-r border-border flex flex-col transition-all duration-300 shrink-0 bg-surface",
        selectedUserId ? "hidden md:flex" : "flex"
      )}>
        <div className="p-6 border-b border-border">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-text">Messages</h2>
            <button 
              onClick={() => navigate('/')}
              className="p-2 text-text/40 hover:text-primary hover:bg-primary/10 rounded-xl transition-all"
              title="Back to App"
            >
              <ArrowLeft size={20} />
            </button>
          </div>
          
          {/* Tabs */}
          <div className="flex bg-background rounded-xl p-1 mb-4 border border-border">
            <button
              onClick={() => setActiveTab('friends')}
              className={clsx(
                "flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 relative",
                activeTab === 'friends' ? "bg-surface text-primary shadow-sm" : "text-text/40 hover:text-text"
              )}
            >
              <Users size={14} /> Friends
              {friendsUnread > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[8px] flex items-center justify-center rounded-full border-2 border-surface">
                  {friendsUnread}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('world')}
              className={clsx(
                "flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 relative",
                activeTab === 'world' ? "bg-surface text-primary shadow-sm" : "text-text/40 hover:text-text"
              )}
            >
              <Globe size={14} /> World
            </button>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text/40" size={18} />
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={activeTab === 'friends' ? "Search friends..." : "Search world..."}
              className="w-full pl-10 pr-4 py-2 bg-background rounded-xl border border-border focus:ring-2 focus:ring-primary text-sm text-text placeholder-text/40"
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto bg-surface">
          {/* Incoming Requests Section in Sidebar */}
          {activeTab === 'friends' && incomingRequests.length > 0 && (
            <div className="p-4 bg-primary/10 border-b border-primary/20">
              <h4 className="text-[10px] font-bold text-primary uppercase tracking-wider mb-3">Incoming Requests</h4>
              <div className="space-y-2">
                {incomingRequests.map(req => {
                  const sender = users.find(u => u.id === req.fromId);
                  if (!sender) return null;
                  return (
                    <div key={req.id} className="flex items-center gap-2 bg-surface p-2 rounded-xl shadow-sm border border-border">
                      <img src={sender.avatar || `https://ui-avatars.com/api/?name=${sender.name}`} className="w-8 h-8 rounded-full" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1">
                          <span className="text-xs font-bold text-text truncate">{sender.name}</span>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <button onClick={() => handleAcceptRequest(req)} className="p-1 bg-green-500 text-white rounded-lg hover:bg-green-600"><Check size={14} /></button>
                        <button onClick={() => handleRejectRequest(req.id)} className="p-1 bg-red-500 text-white rounded-lg hover:bg-red-600"><X size={14} /></button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {filteredUsers.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-text/40 text-sm">
                {activeTab === 'friends' 
                  ? "No friends found. Switch to World to find people!" 
                  : "No users found in the world."}
              </p>
            </div>
          ) : (
            filteredUsers.map(u => {
              const chatId = [user.id, u.id].sort().join('-');
              const chat = chats.find(c => c.id === chatId);
              const status = getRequestStatus(u.id);
              const isFriend = user.friends?.includes(u.id);
              const isSystem = u.id === 'social-connect-system';
              const unreadCount = chat?.messages.filter(m => m.receiverId === user.id && !m.isRead).length || 0;
              const hasUnread = unreadCount > 0;

              return (
                <button
                  key={u.id}
                  onClick={() => setSelectedUserId(u.id)}
                  className={clsx(
                    "w-full p-4 flex items-center gap-4 hover:bg-background transition-colors border-b border-border relative",
                    selectedUserId === u.id && "bg-primary/10"
                  )}
                >
                  {u.avatar ? (
                    <img src={u.avatar} alt={u.name} className="w-12 h-12 rounded-full object-cover" />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                      {u.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="flex-1 text-left min-w-0">
                    <div className="flex justify-between items-baseline">
                      <div className="flex items-center gap-2 min-w-0">
                        <h3 className={clsx("font-bold text-text truncate", hasUnread && "text-primary")}>
                          {u.name}
                        </h3>
                      </div>
                      {isFriend && chat?.lastMessage && (
                        <span className="text-[10px] text-text/40">
                          {format(new Date(chat.lastMessage.timestamp), 'HH:mm')}
                        </span>
                      )}
                    </div>
                    <p className={clsx("text-sm truncate flex items-center gap-2", hasUnread ? "text-text font-medium" : "text-text/60")}>
                      {hasUnread && (
                        <span className="px-1.5 py-0.5 bg-primary/10 text-primary text-[8px] font-bold rounded uppercase">
                          {isSystem ? 'System' : `New ${activeTab === 'friends' ? 'Friend' : 'World'}`}
                        </span>
                      )}
                      {isFriend || isSystem
                        ? (chat?.lastMessage ? chat.lastMessage.content : "Start a conversation")
                        : (status === 'sent' ? "Friend request sent" : status === 'received' ? "Sent you a request" : "Not in your friend list")}
                    </p>
                  </div>
                  {hasUnread && (
                    <div className="w-5 h-5 bg-primary text-white text-[10px] font-black flex items-center justify-center rounded-full absolute right-4 top-1/2 -translate-y-1/2 shadow-sm">
                      {unreadCount}
                    </div>
                  )}
                  {!isFriend && !isSystem && !hasUnread && (
                    <div className="text-primary">
                      {status === 'sent' ? <Clock size={16} /> : status === 'received' ? <UserPlus size={16} /> : <UserPlus size={16} className="opacity-20" />}
                    </div>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Chat Window */}
      <div className={clsx(
        "flex-1 flex flex-col bg-background transition-all duration-300",
        !selectedUserId ? "hidden md:flex items-center justify-center" : "flex"
      )}>
        {selectedUser ? (
          <>
            {/* Header */}
            <div className="p-4 bg-surface border-b border-border flex items-center gap-4">
              <button onClick={() => setSelectedUserId(null)} className="md:hidden p-2 hover:bg-background rounded-full text-text/40 hover:text-text transition-colors">
                <ArrowLeft size={24} />
              </button>
              {selectedUser.avatar ? (
                <img src={selectedUser.avatar} alt={selectedUser.name} className="w-10 h-10 rounded-full object-cover" />
              ) : (
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                  {selectedUser.name.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-text">{selectedUser.name}</h3>
                </div>
                <span className="text-xs text-accent font-medium">{isBlocked ? 'Blocked' : 'Online'}</span>
              </div>
              <div className="flex items-center gap-2 relative">
                <button 
                  onClick={() => setShowMoreMenu(!showMoreMenu)}
                  className="p-2 text-text/40 hover:text-text hover:bg-background rounded-xl transition-colors"
                >
                  <MoreVertical size={20} />
                </button>
                
                {showMoreMenu && (
                  <div className="absolute top-full right-0 mt-2 w-48 bg-surface rounded-2xl shadow-xl border border-border py-2 z-50">
                    <button 
                      onClick={() => {
                        if (isBlocked) {
                          dispatch({ type: 'UNBLOCK_USER', payload: selectedUser.id });
                        } else {
                          if (confirm(`Are you sure you want to block ${selectedUser.name}?`)) {
                            dispatch({ type: 'BLOCK_USER', payload: selectedUser.id });
                            setSelectedUserId(null);
                          }
                        }
                        setShowMoreMenu(false);
                      }}
                      className={clsx(
                        "w-full px-4 py-2 text-left text-sm flex items-center gap-2 transition-colors",
                        isBlocked ? "text-primary hover:bg-primary/10" : "text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                      )}
                    >
                      <Ban size={16} />
                      {isBlocked ? 'Unblock User' : 'Block User'}
                    </button>
                  </div>
                )}

                {!isFriend && !isBlocked && (
                  <div className="flex items-center gap-2">
                    {getRequestStatus(selectedUser.id) === 'sent' ? (
                      <span className="px-4 py-2 bg-primary/10 text-primary rounded-xl text-xs font-bold flex items-center gap-2">
                        <Clock size={14} /> Request Sent
                      </span>
                    ) : getRequestStatus(selectedUser.id) === 'received' ? (
                      <button 
                        onClick={() => {
                          const req = friendRequests.find(r => r.fromId === selectedUser.id && r.toId === user.id);
                          if (req) handleAcceptRequest(req);
                        }}
                        className="px-4 py-2 bg-green-600 text-white rounded-xl text-xs font-bold hover:bg-green-700 transition-colors flex items-center gap-2"
                      >
                        <Check size={14} /> Accept Request
                      </button>
                    ) : (
                      <button 
                        onClick={() => handleAddFriend(selectedUser)}
                        className="px-4 py-2 bg-primary text-white rounded-xl text-xs font-bold hover:bg-primary/90 transition-colors flex items-center gap-2"
                      >
                        <UserPlus size={14} /> Add Friend
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-background">
              {isBlocked ? (
                <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
                  <div className="w-16 h-16 bg-red-50 dark:bg-red-900/20 rounded-full flex items-center justify-center">
                    <Ban size={32} className="text-red-600" />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-text">User Blocked</h4>
                    <p className="text-sm text-text/60 max-w-xs mx-auto">
                      You have blocked this user. You cannot send or receive messages from them.
                    </p>
                  </div>
                  <button 
                    onClick={() => dispatch({ type: 'UNBLOCK_USER', payload: selectedUser.id })}
                    className="px-6 py-2 bg-primary text-white rounded-xl text-sm font-bold hover:bg-primary/90 transition-colors"
                  >
                    Unblock {selectedUser.name}
                  </button>
                </div>
              ) : (
                <>
                  {currentChat?.messages
                    .filter(m => m.deletedFor !== user.id)
                    .map((msg) => {
                      const sender = users.find(u => u.id === msg.senderId);
                      return (
                        <div 
                          key={msg.id} 
                          className={clsx(
                            "flex flex-col max-w-[80%] group relative",
                            msg.senderId === user.id ? "ml-auto items-end" : "mr-auto items-start"
                          )}
                        >
                          <div className={clsx(
                            "flex items-center gap-2 mb-1",
                            msg.senderId === user.id ? "flex-row-reverse" : "flex-row"
                          )}>
                            <span className="text-[10px] font-bold text-text">{sender?.name || 'Unknown'}</span>
                            <span className="text-[10px] text-text/40">
                              {format(new Date(msg.timestamp), 'HH:mm')}
                            </span>
                          </div>
                          <div className={clsx(
                            "flex items-center gap-2 w-full",
                            msg.senderId === user.id ? "justify-end" : "justify-start"
                          )}>
                            {!msg.isDeleted && (
                              <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                                {msg.senderId === user.id && (
                                  <button 
                                    onClick={() => {
                                      setEditingMessageId(msg.id);
                                      setMessageText(msg.content);
                                    }}
                                    className="p-1 text-text/40 hover:text-primary rounded-lg hover:bg-primary/10"
                                    title="Edit message"
                                  >
                                    <Edit2 size={12} />
                                  </button>
                                )}
                                <button 
                                  onClick={() => setDeletingMessageId(msg.id)}
                                  className="p-1 text-text/40 hover:text-red-600 rounded-lg hover:bg-primary/10"
                                  title="Delete message"
                                >
                                  <Trash2 size={12} />
                                </button>
                              </div>
                            )}
                            
                            <div className={clsx(
                              "px-4 py-2 rounded-2xl text-sm",
                              msg.senderId === user.id 
                                ? "bg-primary text-white rounded-tr-none" 
                                : "bg-surface text-text rounded-tl-none shadow-sm border border-border",
                              msg.isDeleted && "italic opacity-50"
                            )}>
                              {msg.content}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  <div ref={messagesEndRef} />
                </>
              )}
            </div>

            {/* Input */}
            {!isBlocked && (
              <div className="p-4 bg-surface border-t border-border">
                {chatError && (
                  <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-xl text-sm font-medium flex items-start gap-3 border border-red-100 dark:border-red-900/30">
                    <AlertTriangle size={18} className="shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="font-bold">Message Restricted</p>
                      <p>{chatError}</p>
                    </div>
                    <button onClick={() => setChatError(null)}><X size={16} /></button>
                  </div>
                )}
                {editingMessageId && (
                  <div className="flex items-center justify-between px-4 py-2 bg-primary/10 rounded-t-xl border-b border-primary/20 mb-2">
                    <span className="text-xs font-medium text-primary flex items-center gap-2">
                      <Edit2 size={12} /> Editing message
                    </span>
                    <button 
                      onClick={() => {
                        setEditingMessageId(null);
                        setMessageText('');
                      }}
                      className="text-xs text-primary/60 hover:text-primary"
                    >
                      Cancel
                    </button>
                  </div>
                )}
                <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                  <div className="relative">
                    <button 
                      type="button"
                      onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                      className="p-2 text-text/40 hover:text-primary hover:bg-background rounded-xl transition-colors"
                    >
                      <Smile size={24} />
                    </button>
                    {showEmojiPicker && (
                      <div className="absolute bottom-full left-0 mb-4 p-4 bg-surface rounded-3xl shadow-[0_10px_40px_rgba(0,0,0,0.1)] border border-border z-50 w-64">
                        <div className="flex justify-between items-center mb-3">
                          <span className="text-xs font-bold text-text/40 uppercase tracking-wider">Emojis</span>
                          <button onClick={() => setShowEmojiPicker(false)} className="text-text/40 hover:text-text">
                            <X size={14} />
                          </button>
                        </div>
                        <div className="grid grid-cols-4 gap-3">
                          {emojiGroups.flat().map(emoji => (
                            <button 
                              key={emoji} 
                              type="button"
                              onClick={() => addEmoji(emoji)}
                              className="w-10 h-10 flex items-center justify-center hover:bg-primary/10 rounded-2xl text-2xl transition-all hover:scale-110 active:scale-95"
                            >
                              {emoji}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                  <input 
                    type="text" 
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder={isRestricted ? "You are restricted from messaging" : "Type a message..."} 
                    disabled={isRestricted}
                    className="flex-1 px-4 py-3 bg-background rounded-xl border border-border focus:ring-2 focus:ring-primary text-sm text-text placeholder-text/40 disabled:opacity-50"
                  />
                  <button 
                    type="submit"
                    disabled={!messageText.trim() || isRestricted}
                    className="p-3 bg-primary text-white rounded-xl hover:bg-primary/90 transition-colors disabled:opacity-50"
                  >
                    <Send size={20} />
                  </button>
                </form>
              </div>
            )}
          </>
        ) : (
          <div className="text-center p-8">
            <div className="w-20 h-20 bg-surface rounded-full flex items-center justify-center mx-auto mb-4 border border-border">
              <UserIcon size={40} className="text-text/20" />
            </div>
            <h3 className="text-lg font-bold text-text">Select a conversation</h3>
            <p className="text-text/60 text-sm max-w-xs mx-auto mt-2">
              Choose a friend from the list or find new people in the World tab.
            </p>
          </div>
        )}
      </div>
      {/* Delete Confirmation Modal */}
      {deletingMessageId && (
        <div className="fixed inset-0 bg-black/20 backdrop-blur-[1px] z-[100] flex items-center justify-center p-4">
          <div className="bg-surface rounded-[2rem] p-6 max-w-[280px] w-full shadow-2xl animate-in fade-in zoom-in duration-200 border border-border">
            <div className="w-12 h-12 bg-red-50 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 size={24} className="text-red-500" />
            </div>
            <h3 className="text-lg font-black text-center text-text mb-1 tracking-tight">Delete Message?</h3>
            <p className="text-text/40 text-center text-[11px] mb-6 font-medium leading-tight px-2">
              This action cannot be undone.
            </p>
            <div className="space-y-2">
              <button 
                onClick={() => {
                  dispatch({ type: 'DELETE_MESSAGE', payload: { chatId: chatId!, messageId: deletingMessageId, forBoth: false } });
                  setDeletingMessageId(null);
                }}
                className="w-full py-3 bg-background border border-border text-text rounded-xl text-xs font-bold hover:bg-surface transition-all active:scale-[0.98]"
              >
                Delete for me
              </button>
              
              {currentChat?.messages.find(m => m.id === deletingMessageId)?.senderId === user.id && (
                <button 
                  onClick={() => {
                    dispatch({ type: 'DELETE_MESSAGE', payload: { chatId: chatId!, messageId: deletingMessageId, forBoth: true } });
                    setDeletingMessageId(null);
                  }}
                  className="w-full py-3 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700 transition-all shadow-md shadow-red-100 active:scale-[0.98]"
                >
                  Delete for everyone
                </button>
              )}
              
              <button 
                onClick={() => setDeletingMessageId(null)}
                className="w-full py-1 text-text/40 text-[11px] font-bold hover:text-text transition-colors mt-1"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
