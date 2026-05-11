import React from 'react';
import { useApp } from '../context/AppContext';
import { PostCard } from './PostCard';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { Users, Calendar, Edit3 } from 'lucide-react';

export const Profile = () => {
  const { state } = useApp();
  const { user, posts } = state;
  const navigate = useNavigate();

  if (!user) return null;

  const userPosts = posts.filter(post => post.author === user.name);
  const friendCount = user.friends?.length || 0;
  const registrationDate = user.createdAt ? format(new Date(user.createdAt), 'MMMM dd, yyyy') : 'Recently';

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      {/* Header */}
      <div className="bg-surface rounded-[2.5rem] shadow-sm border border-border overflow-hidden">
        <div 
          className="h-48 transition-all duration-500 bg-surface relative border-b border-border"
        >
          {user.bannerImage ? (
            <img src={user.bannerImage} alt="Banner" className="w-full h-full object-cover" />
          ) : (
            <div 
              className="w-full h-full"
              style={{ backgroundColor: user.bannerColor || '#4f46e5' }}
            />
          )}
        </div>
        <div className="px-8 py-10 relative">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="flex flex-col md:flex-row items-center md:items-end gap-6">
              <div 
                className="w-32 h-32 rounded-[2rem] border-4 border-surface shadow-xl flex items-center justify-center text-white text-4xl font-black overflow-hidden -mt-24 bg-primary"
              >
                {user.avatar ? (
                  <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                ) : (
                  user.name.charAt(0).toUpperCase()
                )}
              </div>
              <div className="text-center md:text-left mb-2">
                <div className="flex items-center justify-center md:justify-start gap-3 mb-2">
                  <h1 className="text-3xl font-black text-text tracking-tight">{user.name}</h1>
                  <span className="bg-red-50 dark:bg-red-900/20 text-red-500 text-xs font-bold px-3 py-1 rounded-full border border-red-100 dark:border-red-900/30">
                    Streak: {user.toxicityStreak || 0}
                  </span>
                </div>
                <div className="flex flex-wrap justify-center md:justify-start gap-4">
                  <div className="flex items-center gap-1.5 text-text/60 font-bold text-sm">
                    <Users size={16} className="text-primary" />
                    <span>{friendCount} Friends</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-text/60 font-bold text-sm">
                    <Calendar size={16} className="text-primary" />
                    <span>Registered: {registrationDate}</span>
                  </div>
                </div>
                {user.bio && (
                  <p className="mt-4 text-text/80 text-sm font-medium leading-relaxed max-w-md">
                    {user.bio}
                  </p>
                )}
              </div>
            </div>
            <div className="flex justify-center">
              <button 
                onClick={() => navigate('/edit-profile')}
                className="w-12 h-12 bg-primary text-white rounded-2xl font-bold hover:bg-primary/90 transition-all flex items-center justify-center shadow-lg shadow-primary/10"
                title="Edit Profile"
              >
                <Edit3 size={20} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* User Posts */}
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <h2 className="text-2xl font-black text-text tracking-tight">My Posts</h2>
          <span className="bg-primary/10 text-primary text-xs font-bold px-3 py-1 rounded-full">
            {userPosts.length} Total
          </span>
        </div>
        
        {userPosts.length > 0 ? (
          userPosts.map(post => (
            <PostCard key={post.id} post={post} isProfileView={true} />
          ))
        ) : (
          <div className="text-center py-20 bg-surface rounded-[2.5rem] border border-border shadow-sm">
            <div className="w-16 h-16 bg-surface border border-border rounded-2xl flex items-center justify-center mx-auto mb-4 text-text/20">
              <Edit3 size={32} />
            </div>
            <p className="text-text/40 font-bold">You haven't posted anything yet.</p>
            <button 
              onClick={() => navigate('/create-post')}
              className="mt-4 text-primary font-bold hover:underline"
            >
              Share your first thought
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
