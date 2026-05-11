import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Image, Send, Video, Mic, X, AlertTriangle, FileVideo, Music } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { analyzeContent, censorTextAI } from '../services/gemini';
import { checkToxicity, getToxicityPenalty, censorText } from '../utils/toxicity';
import { Message } from '../types';
import { extractVideoFrames } from '../utils/video';

export const CreatePostPage = () => {
  const [content, setContent] = useState('');
  const [selectedImage, setSelectedImage] = useState<{ file: File, url: string } | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<{ file: File, url: string } | null>(null);
  const [selectedAudio, setSelectedAudio] = useState<{ file: File, url: string } | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);
  
  const { state, dispatch } = useApp();
  const { user } = state;
  const navigate = useNavigate();

  if (!user) return null;

  const isBanned = user?.isPermanentlyBanned || (user?.isBanned && user?.banUntil && new Date(user.banUntil) > new Date());
  const isMuted = user?.isMuted && user?.muteExpiresAt && new Date(user.muteExpiresAt) > new Date();
  const isRestricted = isBanned || isMuted;

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>, setter: (value: { file: File, url: string } | null) => void) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setter({ file, url });
    }
    e.target.value = ''; // Reset input
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const handlePost = async () => {
    if (!content.trim() && !selectedImage && !selectedVideo && !selectedAudio) return;

    setIsAnalyzing(true);
    setError(null);

    try {
      let imagesToAnalyze: string[] = [];
      
      if (selectedImage) {
        const base64 = await fileToBase64(selectedImage.file);
        imagesToAnalyze.push(base64);
      }
      
      if (selectedVideo) {
        const frames = await extractVideoFrames(selectedVideo.file, 10);
        imagesToAnalyze.push(...frames);
      }

      const analysis = await analyzeContent(content, imagesToAnalyze);

      if (!analysis.isSafe) {
        setError(`Post blocked: ${analysis.reason || 'Contains restricted content.'}`);
        setIsAnalyzing(false);
        return;
      }

      // Use AI for comprehensive multilingual censorship and toxicity detection
      const { censoredText, isToxic } = await censorTextAI(content);
      let finalContent = censoredText;

      if (isToxic) {
        setError("Post blocked: Please maintain a positive environment and avoid using inappropriate language.");
        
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
            alert(`Warning: Your post was flagged as toxic. Your toxicity streak is now ${penalty.newStreak}.`);
          }
        }
        setIsAnalyzing(false);
        return;
      }

      const newPost = {
        id: Date.now().toString(),
        content: finalContent,
        author: user.name,
        timestamp: new Date(),
        sentiment: 'neutral' as const,
        toxicityScore: 0,
        likes: 0,
        likedBy: [],
        views: 0,
        imageUrl: selectedImage?.url || undefined,
        videoUrl: selectedVideo?.url || undefined,
        audioUrl: selectedAudio?.url || undefined,
        comments: []
      };

      dispatch({ type: 'ADD_POST', payload: newPost });
      setContent('');
      setSelectedImage(null);
      setSelectedVideo(null);
      setSelectedAudio(null);
      navigate('/'); 

    } catch (err) {
      console.error("Posting failed", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const clearSelection = (setter: (value: any | null) => void) => {
    setter(null);
  }

  return (
    <div className="max-w-2xl mx-auto pt-8">
      <div className="bg-surface rounded-[2rem] p-8 shadow-sm border border-border">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xl">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <h2 className="text-lg font-bold text-text">Post something, {user.name.split(' ')[0]}</h2>
        </div>

        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          disabled={isRestricted}
          placeholder={isRestricted ? "You are restricted from posting due to your toxicity streak." : "What's on your mind?"}
          className="w-full h-40 p-4 bg-background rounded-2xl border border-border focus:ring-2 focus:ring-primary resize-none text-lg placeholder-text/40 text-text disabled:opacity-50"
        />

        {isRestricted && (
          <div className="mt-4 p-4 bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400 rounded-xl text-sm font-medium flex items-start gap-3 border border-orange-100 dark:border-orange-900/30">
            <AlertTriangle size={20} className="shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-base">Posting Restricted</p>
              <p>Your toxicity streak is {user.toxicityStreak}. You are restricted from creating new posts until your streak is reset by maintaining a positive presence.</p>
            </div>
          </div>
        )}

        {/* Previews */}
        <div className="space-y-4 my-6">
          {selectedImage && <PreviewCard file={selectedImage.url} type="Image" onClear={() => clearSelection(setSelectedImage)} />}
          {selectedVideo && <PreviewCard file={selectedVideo.url} type="Video" onClear={() => clearSelection(setSelectedVideo)} />}
          {selectedAudio && <PreviewCard file={selectedAudio.url} type="Audio" onClear={() => clearSelection(setSelectedAudio)} />}
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-xl text-sm font-medium flex items-start gap-3 border border-red-100 dark:border-red-900/30">
            <AlertTriangle size={20} className="shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-bold">Content Restricted</p>
              <p>{error}</p>
            </div>
            <button onClick={() => setError(null)}><X size={16} /></button>
          </div>
        )}

        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            <button onClick={() => imageInputRef.current?.click()} className="p-3 text-text/40 hover:bg-background rounded-xl transition-colors" title="Add Image">
              <Image size={24} />
            </button>
            <button onClick={() => videoInputRef.current?.click()} className="p-3 text-text/40 hover:bg-background rounded-xl transition-colors" title="Add Video">
              <Video size={24} />
            </button>
            <button onClick={() => audioInputRef.current?.click()} className="p-3 text-text/40 hover:bg-background rounded-xl transition-colors" title="Record Audio">
              <Mic size={24} />
            </button>
            <input type="file" ref={imageInputRef} onChange={(e) => handleFileSelect(e, setSelectedImage)} accept="image/*" className="hidden" />
            <input type="file" ref={videoInputRef} onChange={(e) => handleFileSelect(e, setSelectedVideo)} accept="video/*" className="hidden" />
            <input type="file" ref={audioInputRef} onChange={(e) => handleFileSelect(e, setSelectedAudio)} accept="audio/*" className="hidden" />
          </div>

          <button 
            onClick={handlePost}
            disabled={(!content.trim() && !selectedImage && !selectedVideo && !selectedAudio) || isAnalyzing || isRestricted}
            className="px-8 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary/20"
          >
            {isAnalyzing ? (
              <><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />Analyzing...</>
            ) : (
              <><Send size={20} />Post</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

const PreviewCard = ({ file, type, onClear }: { file: string, type: 'Image' | 'Video' | 'Audio', onClear: () => void }) => {
  const Icon = type === 'Video' ? FileVideo : Music;
  return (
    <div className="relative bg-white dark:bg-gray-800 p-3 rounded-xl flex items-center gap-4 border border-gray-100 dark:border-gray-700">
      {type === 'Image' ? (
        <img src={file} alt="Preview" className="w-16 h-16 object-cover rounded-lg" />
      ) : (
        <div className="w-16 h-16 bg-white dark:bg-gray-700 border border-gray-100 dark:border-transparent rounded-lg flex items-center justify-center">
          <Icon size={32} className="text-gray-500 dark:text-gray-400" />
        </div>
      )}
      <div className="flex-1">
        <p className="font-bold text-gray-800 dark:text-gray-200">{type} selected</p>
        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{file.substring(0, 50)}...</p>
      </div>
      <button onClick={onClear} className="p-1 text-gray-400 dark:text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full">
        <X size={16} />
      </button>
    </div>
  )
}
