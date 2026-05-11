import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Home, MessageCircle, User, Settings, Info, LogOut, Shield, Plus, Heart } from 'lucide-react';
import { useApp } from '../context/AppContext';
import clsx from 'clsx';

export const Sidebar = () => {
  const { state, dispatch } = useApp();
  const { user } = state;
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch({ type: 'LOGOUT' });
    navigate('/login');
  };

  const NavItem = ({ to, icon: Icon, label, isButton = false, badgeCount = 0, showDotOnly = false }: { to: string, icon: any, label: string, isButton?: boolean, badgeCount?: number, showDotOnly?: boolean }) => (
    <NavLink 
      to={to} 
      className={({ isActive }) => clsx(
        "flex items-center gap-4 px-6 py-3 rounded-2xl text-sm font-bold transition-all duration-200 relative",
        isButton 
          ? "bg-primary/10 text-primary mt-4 mb-4 hover:bg-primary/20" 
          : isActive 
            ? "bg-primary/10 text-primary" 
            : "text-gray-500 dark:text-gray-400 hover:bg-background hover:text-text"
      )}
    >
      <Icon size={isButton ? 20 : 22} strokeWidth={2.5} />
      {label}
      {badgeCount > 0 && (
        showDotOnly ? (
          <span className="absolute right-6 top-1/2 -translate-y-1/2 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-surface shadow-sm"></span>
        ) : (
          <span className="absolute right-6 top-1/2 -translate-y-1/2 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
            {badgeCount > 99 ? '99+' : badgeCount}
          </span>
        )
      )}
    </NavLink>
  );

  if (!user) return null;

  const unreadMessagesCount = state.chats.reduce((acc, chat) => {
    return acc + chat.messages.filter(m => m.receiverId === user.id && !m.isRead).length;
  }, 0);

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-72 bg-surface h-screen fixed left-0 top-0 flex-col z-50 shadow-[4px_0_24px_rgba(0,0,0,0.02)] border-r border-border overflow-y-auto scrollbar-hide">
        <div className="flex flex-col min-h-full p-6">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-10 px-2 shrink-0">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h1 className="text-xl font-extrabold text-text tracking-tight">SocialConnect</h1>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-2">
            <NavItem to="/" icon={Home} label="Feed" />
            <NavItem to="/create-post" icon={Plus} label="Post" />
            <NavItem to="/chat" icon={MessageCircle} label="Chat" badgeCount={unreadMessagesCount} showDotOnly={true} />
            <NavItem to="/profile" icon={User} label="Me" />
            <NavItem to="/settings" icon={Settings} label="Settings" />
          </nav>

          {/* Bottom Section */}
          <div className="mt-auto pt-10 space-y-6 shrink-0">
            {/* User Info & Streak */}
            <div className="bg-surface rounded-2xl p-4 border border-border shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-text truncate">{user.name}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="bg-red-50 dark:bg-red-900/20 text-red-500 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                    S: {user.toxicityStreak || 0}
                  </span>
                </div>
              </div>
            </div>

            {/* Sign Out */}
            <button 
              onClick={handleLogout}
              className="flex items-center gap-4 px-6 py-2 text-gray-400 dark:text-gray-500 hover:text-text font-bold text-sm transition-colors w-full"
            >
              <LogOut size={20} />
              SIGN OUT
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full bg-surface border-t border-border z-50 px-2 py-1 flex items-center justify-around shadow-[0_-4px_24px_rgba(0,0,0,0.04)]">
        <NavLink to="/" className={({ isActive }) => clsx("flex flex-col items-center p-2 gap-1", isActive ? "text-primary" : "text-gray-400")}>
          <Home size={22} />
          <span className="text-[10px] font-bold">Feed</span>
        </NavLink>
        <NavLink to="/chat" className={({ isActive }) => clsx("flex flex-col items-center p-2 gap-1 relative", isActive ? "text-primary" : "text-gray-400")}>
          <MessageCircle size={22} />
          <span className="text-[10px] font-bold">Chat</span>
          {unreadMessagesCount > 0 && (
            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-surface"></span>
          )}
        </NavLink>
        <NavLink to="/create-post" className="flex flex-col items-center p-2 -mt-8">
          <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center text-white shadow-lg shadow-primary/30 border-4 border-surface">
            <Plus size={24} strokeWidth={3} />
          </div>
          <span className="text-[10px] font-bold mt-1 text-primary">Post</span>
        </NavLink>
        <NavLink to="/profile" className={({ isActive }) => clsx("flex flex-col items-center p-2 gap-1", isActive ? "text-primary" : "text-gray-400")}>
          <User size={22} />
          <span className="text-[10px] font-bold">Me</span>
        </NavLink>
        <NavLink to="/settings" className={({ isActive }) => clsx("flex flex-col items-center p-2 gap-1", isActive ? "text-primary" : "text-gray-400")}>
          <Settings size={22} />
          <span className="text-[10px] font-bold">Settings</span>
        </NavLink>
      </nav>
    </>
  );
};
