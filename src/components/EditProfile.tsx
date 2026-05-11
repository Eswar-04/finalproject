import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { User, Camera, ArrowLeft, Save, Loader2, CheckCircle2, FileText, Upload, Image as ImageIcon, X } from 'lucide-react';
import { motion } from 'motion/react';

export const EditProfile = () => {
  const { state, dispatch } = useApp();
  const { user } = state;
  const navigate = useNavigate();
  
  const [name, setName] = useState(user?.name || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [bannerImage, setBannerImage] = useState(user?.bannerImage || '');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!user) return null;

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleBannerUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setBannerImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 800));
    
    dispatch({
      type: 'UPDATE_USER',
      payload: { name, avatar, bio, bannerImage }
    });
    
    setIsLoading(false);
    setIsSuccess(true);
    
    setTimeout(() => {
      setIsSuccess(false);
      navigate('/profile');
    }, 1500);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <button 
        onClick={() => navigate('/profile')}
        className="flex items-center gap-2 text-text/40 hover:text-text font-bold mb-8 transition-colors"
      >
        <ArrowLeft size={20} /> Back to Profile
      </button>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-surface rounded-3xl shadow-xl border border-border overflow-hidden"
      >
        <div 
          className="h-48 relative transition-all duration-500 bg-surface border-b border-border group/banner"
        >
          {bannerImage ? (
            <img src={bannerImage} alt="Banner" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <ImageIcon className="text-white/20" size={48} />
            </div>
          )}
          
          <label className="absolute inset-0 bg-black/40 opacity-0 group-hover/banner:opacity-100 transition-all flex flex-col items-center justify-center cursor-pointer text-white backdrop-blur-[2px]">
            <Upload size={32} className="mb-2" />
            <span className="text-sm font-bold uppercase tracking-wider">Change Banner</span>
            <input type="file" className="hidden" accept="image/*" onChange={handleBannerUpload} />
          </label>

          {bannerImage && (
            <button
              type="button"
              onClick={() => setBannerImage('')}
              className="absolute top-4 right-4 w-10 h-10 bg-black/50 hover:bg-black/70 text-white rounded-full flex items-center justify-center backdrop-blur-md transition-all z-10 opacity-0 group-hover/banner:opacity-100"
              title="Remove Banner"
            >
              <X size={20} />
            </button>
          )}

          <div className="absolute -bottom-12 left-8">
            <div className="relative group/avatar">
              {avatar ? (
                <img src={avatar} alt="Avatar" className="w-24 h-24 rounded-3xl border-4 border-surface object-cover bg-surface shadow-lg" />
              ) : (
                <div className="w-24 h-24 rounded-3xl border-4 border-surface bg-primary/10 flex items-center justify-center text-primary text-3xl font-bold shadow-lg">
                  {user.name.charAt(0).toUpperCase()}
                </div>
              )}
              <label className="absolute inset-0 bg-black/40 opacity-0 group-hover/avatar:opacity-100 transition-all rounded-3xl flex flex-col items-center justify-center cursor-pointer text-white backdrop-blur-[2px]">
                <Camera size={24} className="mb-1" />
                <span className="text-[10px] font-bold uppercase tracking-wider">Change DP</span>
                <input type="file" className="hidden" accept="image/*" onChange={handleAvatarUpload} />
              </label>

              {avatar && (
                <button
                  type="button"
                  onClick={() => setAvatar('')}
                  className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center shadow-lg transition-all z-10 opacity-0 group-hover/avatar:opacity-100"
                  title="Remove DP"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>
        </div>

        <form onSubmit={handleSave} className="p-8 pt-16 space-y-6">
          <div>
            <h1 className="text-2xl font-black text-text tracking-tight mb-2">Edit Profile</h1>
            <p className="text-text/40 text-sm font-medium">Update your personal information</p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-text/40 uppercase tracking-wider mb-2">Username</label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-text/40">
                  <User size={18} />
                </div>
                <input 
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-12 pl-12 pr-4 bg-background border border-border rounded-xl focus:ring-2 focus:ring-primary font-medium text-text"
                  placeholder="Your username"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-text/40 uppercase tracking-wider mb-2">Bio</label>
              <div className="relative">
                <div className="absolute left-4 top-4 text-text/40">
                  <FileText size={18} />
                </div>
                <textarea 
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full min-h-[100px] pl-12 pr-4 py-3 bg-background border border-border rounded-xl focus:ring-2 focus:ring-primary font-medium text-text resize-none"
                  placeholder="Tell us about yourself..."
                />
              </div>
            </div>
          </div>

          <div className="pt-4">
            <button 
              type="submit"
              disabled={isLoading || isSuccess}
              className="w-full h-12 bg-primary text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 disabled:opacity-70"
            >
              {isLoading ? (
                <Loader2 className="animate-spin" size={20} />
              ) : isSuccess ? (
                <>
                  <CheckCircle2 size={20} /> Profile Updated
                </>
              ) : (
                <>
                  <Save size={20} /> Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
