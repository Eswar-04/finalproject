import React, { useState } from 'react';
import { Post, Comment, Message } from '../types';
import { formatDistanceToNow } from 'date-fns';
import { Heart, MessageCircle, MoreHorizontal, Smile, Send, ChevronsRight, Trash2, Edit2, X, Check, Ban, Eye, AlertTriangle } from 'lucide-react';
import clsx from 'clsx';
import { useApp } from '../context/AppContext';
import { checkToxicity, getToxicityPenalty, censorText } from '../utils/toxicity';
import { analyzeContent, censorTextAI } from '../services/gemini';
import { motion } from 'motion/react';
import { useEffect } from 'react';

interface PostCardProps {
  post: Post;
  isProfileView?: boolean;
}

export const PostCard: React.FC<PostCardProps> = ({ post, isProfileView }) => {
  const { dispatch, state } = useApp();
  const { user } = state;
  const [showMenu, setShowMenu] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content);
  const [commentText, setCommentText] = useState('');
  const [isPostingComment, setIsPostingComment] = useState(false);
  const [commentError, setCommentError] = useState<string | null>(null);
  const [editError, setEditError] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const isAuthor = user?.name === post.author;
  const hasLiked = user && post.likedBy?.includes(user.name);
  
  const isBanned = user?.isPermanentlyBanned || (user?.isBanned && user?.banUntil && new Date(user.banUntil) > new Date());
  const isMuted = user?.isMuted && user?.muteExpiresAt && new Date(user.muteExpiresAt) > new Date();
  const isRestricted = isBanned || isMuted;

  useEffect(() => {
    const alreadyViewed = user?.viewedPosts?.includes(post.id);
    if (user && !isProfileView && !alreadyViewed) {
      dispatch({ type: 'VIEW_POST', payload: post.id });
    }
  }, [post.id, user?.viewedPosts, isProfileView, dispatch]);

  const handleLike = () => {
    if (isRestricted) return;
    dispatch({ type: 'LIKE_POST', payload: post.id });
  };

  const handleDelete = () => {
    dispatch({ type: 'DELETE_POST', payload: post.id });
    setShowDeleteConfirm(false);
  };

  const handleSaveEdit = async () => {
    if (!editContent.trim() || !user || isRestricted) return;

    setEditError(null);

    try {
      // Perform safety analysis
      const analysis = await analyzeContent(editContent);
      if (!analysis.isSafe) {
        setEditError(`Edit blocked: ${analysis.reason || 'Contains restricted content.'}`);
        return;
      }

      // Use AI for comprehensive multilingual censorship and toxicity detection
      const { censoredText, isToxic } = await censorTextAI(editContent);
      let finalContent = censoredText;

      if (isToxic) {
        setEditError("Edit blocked: Please maintain a positive environment and avoid using inappropriate language.");
        
        const penalty = getToxicityPenalty(user.toxicityStreak || 0);
        
        dispatch({ type: 'UPDATE_USER_STATUS', payload: { userId: user.id, toxicityStreak: penalty.newStreak, isBanned: penalty.isBanned, banUntil: penalty.banUntil, isPermanentlyBanned: penalty.isPermanentlyBanned, isMuted: penalty.isMuted, muteExpiresAt: penalty.muteExpiresAt } });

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
            alert(`Warning: Your edited post was flagged as toxic. Your toxicity streak is now ${penalty.newStreak}.`);
          }
        }
        return;
      }

      dispatch({ type: 'EDIT_POST', payload: { id: post.id, content: finalContent } });
      setIsEditing(false);
      setShowMenu(false);
    } catch (error) {
      console.error("Failed to save edit", error);
      setEditError("Something went wrong. Please try again.");
    }
  };

  const handleAddComment = async () => {
    if (!commentText.trim() || !user) return;

    setIsPostingComment(true);
    setCommentError(null);

    try {
      // First, perform safety analysis similar to CreatePostPage
      const analysis = await analyzeContent(commentText);

      if (!analysis.isSafe) {
        setCommentError(`Comment blocked: ${analysis.reason || 'Contains restricted content.'}`);
        setIsPostingComment(false);
        return;
      }

      // Use AI for comprehensive multilingual censorship and toxicity detection
      const { censoredText, isToxic } = await censorTextAI(commentText);
      let finalContent = censoredText;
      
      if (isToxic) {
        const penalty = getToxicityPenalty(user.toxicityStreak || 0);
        
        dispatch({ type: 'UPDATE_USER_STATUS', payload: { userId: user.id, toxicityStreak: penalty.newStreak, isBanned: penalty.isBanned, banUntil: penalty.banUntil, isPermanentlyBanned: penalty.isPermanentlyBanned, isMuted: penalty.isMuted, muteExpiresAt: penalty.muteExpiresAt } });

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
            alert(`Warning: Your comment was flagged as toxic and censored. Your toxicity streak is now ${penalty.newStreak}.`);
          }
        }
        // For comments, we proceed with the censored text instead of blocking
      }

      const newComment: Comment = {
        id: Date.now().toString(),
        author: user.name,
        content: finalContent,
        timestamp: new Date(),
      };

      dispatch({ type: 'ADD_COMMENT', payload: { postId: post.id, comment: newComment } });
      setCommentText('');
    } catch (error) {
      console.error("Failed to post comment", error);
      setCommentError("Something went wrong. Please try again.");
    } finally {
      setIsPostingComment(false);
    }
  };

  return (
    <article className="bg-surface rounded-[2rem] p-8 shadow-sm mb-8 relative border border-border transition-all duration-300">
      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-surface rounded-[2rem] p-8 max-w-sm w-full shadow-2xl border border-border"
          >
            <div className="w-16 h-16 bg-red-50 dark:bg-red-900/20 rounded-2xl flex items-center justify-center text-red-500 mb-6 mx-auto">
              <Trash2 size={32} />
            </div>
            <h3 className="text-xl font-black text-text text-center mb-2">Delete Post?</h3>
            <p className="text-text/60 text-center font-medium mb-8">This action cannot be undone. Are you sure you want to remove this post?</p>
            <div className="flex gap-3">
              <button 
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 h-12 rounded-xl font-bold text-text/60 hover:bg-background transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleDelete}
                className="flex-1 h-12 rounded-xl bg-red-500 text-white font-bold hover:bg-red-600 transition-colors shadow-lg shadow-red-500/20"
              >
                Delete
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xl">
             {post.author.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h3 className="text-lg font-bold text-text">{post.author}</h3>
            </div>
            <p className="text-xs text-text/40 font-medium uppercase tracking-wide">
              {formatDistanceToNow(new Date(post.timestamp), { addSuffix: true })}
            </p>
          </div>
        </div>
        
        {isAuthor && (
          <div className="flex items-center gap-2">
            {isProfileView ? (
              <>
                <button 
                  onClick={() => setIsEditing(true)}
                  className="w-10 h-10 rounded-xl bg-surface border border-border flex items-center justify-center text-text/40 hover:bg-primary/10 hover:text-primary transition-colors"
                  title="Edit"
                >
                  <Edit2 size={18} />
                </button>
                <button 
                  onClick={() => setShowDeleteConfirm(true)}
                  className="w-10 h-10 rounded-xl bg-surface border border-border flex items-center justify-center text-text/40 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 transition-colors"
                  title="Delete"
                >
                  <Trash2 size={18} />
                </button>
              </>
            ) : (
              <div className="relative">
                <button 
                  onClick={() => setShowMenu(!showMenu)}
                  className="w-10 h-10 rounded-full bg-surface border border-border flex items-center justify-center text-text/40 hover:bg-background transition-colors"
                >
                  <MoreHorizontal size={20} />
                </button>
                
                {showMenu && (
                  <div className="absolute right-0 top-12 bg-surface rounded-xl shadow-xl border border-border p-2 min-w-[150px] z-10">
                    <button 
                      onClick={() => { setIsEditing(true); setShowMenu(false); }}
                      className="w-full flex items-center gap-2 px-4 py-2 text-text/60 hover:bg-background rounded-lg text-sm font-medium"
                    >
                      <Edit2 size={16} /> Edit
                    </button>
                    <button 
                      onClick={() => { setShowDeleteConfirm(true); setShowMenu(false); }}
                      className="w-full flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg text-sm font-medium"
                    >
                      <Trash2 size={16} /> Delete
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="mb-6">
        {isEditing ? (
          <div className="space-y-3">
            {editError && (
              <div className="p-4 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-xl text-sm font-medium flex items-start gap-3 border border-red-100 dark:border-red-900/30">
                <AlertTriangle size={18} className="shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-bold">Edit Restricted</p>
                  <p>{editError}</p>
                </div>
                <button onClick={() => setEditError(null)}><X size={16} /></button>
              </div>
            )}
            <textarea
              value={editContent}
              onChange={(e) => {
                setEditContent(e.target.value);
                if (editError) setEditError(null);
              }}
              className="w-full p-4 bg-background rounded-xl border border-border focus:ring-2 focus:ring-primary resize-none text-text"
              rows={3}
            />
            <div className="flex gap-2 justify-end">
              <button 
                onClick={() => { setIsEditing(false); setEditError(null); }}
                className="px-4 py-2 text-text/60 hover:bg-background rounded-lg font-medium text-sm"
              >
                Cancel
              </button>
              <button 
                onClick={handleSaveEdit}
                className="px-4 py-2 bg-primary text-white rounded-lg font-medium text-sm"
              >
                Save
              </button>
            </div>
          </div>
        ) : (
          <p className="text-text/80 text-lg leading-relaxed font-medium">
            {post.content}
          </p>
        )}
      </div>

      {post.imageUrl && !isEditing && (
        <div className="mb-6 rounded-3xl overflow-hidden">
          <img 
            src={post.imageUrl} 
            alt="Post attachment" 
            className="w-full h-auto object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
      )}

      {post.videoUrl && !isEditing && (
        <div className="mb-6 rounded-3xl overflow-hidden bg-black">
          <video controls src={post.videoUrl} className="w-full h-auto" />
        </div>
      )}

      {post.audioUrl && !isEditing && (
        <div className="mb-6">
          <audio controls src={post.audioUrl} className="w-full" />
        </div>
      )}

      {/* Actions */}
      {!isProfileView && (
        <div className="flex items-center gap-6 mb-8">
          <button 
            onClick={handleLike}
            disabled={isRestricted}
            className={clsx(
              "flex items-center gap-2 transition-colors group",
              isRestricted ? "opacity-50 cursor-not-allowed" : (hasLiked ? "text-red-500" : "text-text/40 hover:text-red-500")
            )}
          >
            <Heart size={24} className={clsx("transition-transform group-hover:scale-110", hasLiked && "fill-red-500")} />
            <span className="font-bold text-sm">{post.likes}</span>
          </button>
          
          <button className="flex items-center gap-2 text-text/40 hover:text-primary transition-colors group">
            <MessageCircle size={24} className="transition-transform group-hover:scale-110" />
            <span className="font-bold text-sm">{post.comments?.length || 0}</span>
          </button>

          <div className="flex items-center gap-2 text-text/40 ml-auto">
            <Eye size={20} />
            <span className="font-bold text-sm">{post.views || 0}</span>
          </div>
        </div>
      )}

      {/* Comment Section */}
      {!isProfileView && (
        <div className="bg-background rounded-[2rem] p-6 border border-border">
        {/* Comments List */}
        {post.comments && post.comments.length > 0 && (
          <div className="mb-6 space-y-4">
            {post.comments.map(comment => (
              <div key={comment.id} className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs shrink-0">
                  {comment.author.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold text-text">{comment.author}</span>
                    <span className="text-[10px] text-text/40">
                      {formatDistanceToNow(new Date(comment.timestamp), { addSuffix: true })}
                    </span>
                  </div>
                  <p className="text-sm text-text/80">{comment.content}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Input */}
        <div className="space-y-4">
          {commentError && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-2xl text-sm font-medium flex items-start gap-3 border border-red-100 dark:border-red-900/30"
            >
              <AlertTriangle size={18} className="shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-bold">Comment Restricted</p>
                <p>{commentError}</p>
              </div>
              <button onClick={() => setCommentError(null)}><X size={16} /></button>
            </motion.div>
          )}
          
          <div className="flex items-center gap-3">
            {user && (
              <div className="w-10 h-10 rounded-full bg-surface border-2 border-border shadow-sm flex items-center justify-center text-primary font-bold">
                {user.name.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="flex-1 relative">
              <input 
                type="text" 
                value={commentText}
                onChange={(e) => {
                  setCommentText(e.target.value);
                  if (commentError) setCommentError(null);
                }}
                onKeyDown={(e) => e.key === 'Enter' && !isPostingComment && !isRestricted && handleAddComment()}
                placeholder={isRestricted ? "Restricted due to toxicity streak" : (isPostingComment ? "Analyzing..." : "Write a comment...")}
                disabled={isPostingComment || isRestricted}
                className="w-full h-12 pl-6 pr-12 rounded-full border-2 border-border bg-surface focus:ring-0 focus:border-primary font-medium placeholder-text/40 text-text disabled:bg-background disabled:text-text/40"
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-2">
                 <button 
                   onClick={handleAddComment}
                   disabled={!commentText.trim() || isPostingComment || isRestricted}
                   className="w-8 h-8 flex items-center justify-center text-primary disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary/10 rounded-full transition-colors"
                 >
                    {isPostingComment ? (
                      <div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                    ) : (
                      <Send size={20} />
                    )}
                 </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    )}
  </article>
);
};
