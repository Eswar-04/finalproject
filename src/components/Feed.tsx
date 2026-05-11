import React from 'react';
import { useApp } from '../context/AppContext';
import { PostCard } from './PostCard';
import { AlertTriangle, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Feed = () => {
  const { state } = useApp();
  const { posts, user } = state;

  if (!user) return null;

  return (
    <div className="max-w-3xl mx-auto relative min-h-screen pb-20">
      <div className="space-y-8">
        {posts.map(post => (
          <PostCard key={post.id} post={post} />
        ))}
        
        {posts.length === 0 && (
          <div className="text-center py-24 bg-surface rounded-[2rem] shadow-sm border border-border transition-colors duration-300">
            <div className="w-16 h-16 bg-surface text-primary rounded-full flex items-center justify-center mx-auto mb-4 border border-primary/20">
              <span className="text-2xl">✨</span>
            </div>
            <h3 className="text-xl font-bold text-text mb-2">No moments yet</h3>
            <p className="text-text/60 font-medium">Be the first to share something positive!</p>
          </div>
        )}
      </div>

      {/* Sticky Post Button */}
      <Link 
        to="/create-post"
        className="fixed bottom-8 right-8 w-16 h-16 bg-primary text-white rounded-full shadow-lg hover:bg-primary/90 transition-all flex items-center justify-center z-50 hover:scale-110 active:scale-95"
      >
        <Plus size={32} strokeWidth={3} />
      </Link>
    </div>
  );
};
