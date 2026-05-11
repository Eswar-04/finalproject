import React from 'react';
import { Moon, Sun, Shield, Info, ArrowRight, Baby } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';

export const Settings = () => {
  const { state, dispatch } = useApp();
  const navigate = useNavigate();
  const [isKidsModeEntering, setIsKidsModeEntering] = React.useState(false);

  const handleKidsModeEnter = () => {
    setIsKidsModeEntering(true);
    setTimeout(() => {
      navigate('/safe-experience');
      setIsKidsModeEntering(false);
    }, 400);
  };

  return (
    <div className="max-w-2xl mx-auto pb-20">
      <h1 className="text-2xl font-black text-text mb-8 tracking-tight">Settings</h1>

      {/* Appearance Section */}
      <div className="bg-surface rounded-2xl shadow-sm border border-border overflow-hidden mb-6">
        <div className="px-6 py-4 border-b border-border bg-surface">
          <h3 className="font-bold text-text">Appearance</h3>
        </div>
        <div className="p-2">
          <div 
            className="flex items-center justify-between p-4 hover:bg-background rounded-xl transition-colors cursor-pointer" 
            onClick={() => dispatch({ type: 'TOGGLE_DARK_MODE' })}
          >
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full bg-background border border-border flex items-center justify-center ${state.darkMode ? 'text-primary' : 'text-amber-500'}`}>
                {state.darkMode ? <Moon size={20} /> : <Sun size={20} />}
              </div>
              <div>
                <span className="font-medium block text-text">Dark Mode</span>
                <span className="text-xs text-text/40">
                  {state.darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                </span>
              </div>
            </div>
            
            <div className={`w-12 h-6 rounded-full p-1 transition-colors ${state.darkMode ? 'bg-primary' : 'bg-border'}`}>
              <div className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${state.darkMode ? 'translate-x-6' : 'translate-x-0'}`} />
            </div>
          </div>
        </div>
      </div>

      {/* Safe Experience Section */}
      <div className="bg-surface rounded-2xl shadow-sm border border-border overflow-hidden mb-6">
        <div className="px-6 py-4 border-b border-border bg-surface">
          <h3 className="font-bold text-text">Safety & Kids</h3>
        </div>
        <div className="p-2">
          <div 
            className="flex items-center justify-between p-4 hover:bg-background rounded-xl transition-colors cursor-pointer group" 
            onClick={handleKidsModeEnter}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-pink-50 text-pink-500 flex items-center justify-center">
                <Baby size={20} />
              </div>
              <div>
                <span className="font-medium block text-text">Safe Experience (Kids Mode)</span>
                <span className="text-xs text-text/40">
                  Enter a safe zone with educational content for kids
                </span>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <span className={`text-[10px] font-black uppercase tracking-widest transition-colors ${isKidsModeEntering ? 'text-pink-500' : 'text-text/20 group-hover:text-pink-500'}`}>
                {isKidsModeEntering ? 'Entering...' : 'Enter'}
              </span>
              <div className={`w-12 h-6 rounded-full p-1 transition-colors ${isKidsModeEntering ? 'bg-pink-500' : 'bg-border group-hover:bg-pink-200'}`}>
                <div className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${isKidsModeEntering ? 'translate-x-6' : 'translate-x-0'}`} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* About Section */}
      <div className="bg-surface rounded-2xl shadow-sm border border-border overflow-hidden mb-6">
        <div className="px-6 py-4 border-b border-border bg-surface">
          <h3 className="font-bold text-text">Information</h3>
        </div>
        <div className="p-2">
          <div 
            className="flex items-center justify-between p-4 hover:bg-background rounded-xl transition-colors cursor-pointer group" 
            onClick={() => navigate('/about')}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center">
                <Info size={20} />
              </div>
              <div>
                <span className="font-medium block text-text">About SocialConnect</span>
                <span className="text-xs text-text/40">
                  View the platform guide and platform instructions
                </span>
              </div>
            </div>
            <ArrowRight size={18} className="text-text/20 group-hover:text-primary transition-colors" />
          </div>
        </div>
      </div>

      <div className="mt-8 text-center text-sm text-text/40">
        <p>SocialConnect v1.0.0</p>
        <p className="mt-1">Powered by Neural Control Center</p>
      </div>
    </div>
  );
};


