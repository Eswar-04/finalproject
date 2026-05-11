import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { Mail, Lock, Loader2, ArrowRight, AlertOctagon, X, Eye, EyeOff } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { loginUser } from '../../services/auth';

export const Login = () => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isBanned, setIsBanned] = useState(false);
  const [tempBanMessage, setTempBanMessage] = useState<string | null>(null);
  const { dispatch } = useApp();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setIsBanned(false);
    setTempBanMessage(null);

    try {
      // Use the auth service to login
      const user = loginUser(identifier, password);
      
      if (user.isBanned && user.banUntil && new Date(user.banUntil) > new Date()) {
        const waitTime = Math.ceil((new Date(user.banUntil).getTime() - new Date().getTime()) / 60000);
        setTempBanMessage(`This email is associated with a temporarily banned account. Please wait ${waitTime} more minutes.`);
        setIsLoading(false);
        return;
      }

      dispatch({ type: 'LOGIN', payload: user });
      navigate('/');
    } catch (err: any) {
      if (err.message === 'ACCOUNT_BANNED') {
        setIsBanned(true);
      } else {
        setError(err.message || 'Invalid credentials');
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (isBanned) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="bg-surface rounded-[2.5rem] shadow-2xl p-10 w-full max-w-md border border-red-100 relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-2 bg-red-500"></div>
          <div className="text-center">
            <div className="w-20 h-20 bg-red-50 rounded-3xl flex items-center justify-center mx-auto mb-6 text-red-500">
              <AlertOctagon size={48} />
            </div>
            <h2 className="text-3xl font-black text-text mb-4 tracking-tight">Account Banned</h2>
            <div className="bg-red-50 p-6 rounded-2xl mb-8">
              <p className="text-red-700 font-bold text-lg leading-tight mb-2">
                The account associated with "{identifier}" is permanently banned.
              </p>
              <p className="text-red-600 text-sm font-medium">
                SocialConnect maintains a zero-tolerance policy for persistent toxic behavior. This email/username is no longer permitted on our platform.
              </p>
            </div>
            <button 
              onClick={() => setIsBanned(false)}
              className="w-full py-4 bg-text text-surface rounded-2xl font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2"
            >
              <X size={20} /> Close
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="bg-surface rounded-[2rem] shadow-xl p-8 w-full max-w-md border border-border">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20 mx-auto mb-6">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <h1 className="text-3xl font-black text-text tracking-tight mb-2">Welcome Back</h1>
          <p className="text-text/60 font-medium">Sign in to continue to SocialConnect</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          {tempBanMessage && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 bg-red-50 border border-red-100 rounded-2xl text-center"
            >
              <p className="text-red-600 font-bold text-sm leading-relaxed">
                {tempBanMessage}
              </p>
            </motion.div>
          )}

          <div className="space-y-4">
            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-text/40">
                <Mail size={20} />
              </div>
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Username or Email"
                className="w-full h-14 pl-12 pr-4 bg-background border border-border rounded-2xl focus:ring-2 focus:ring-primary font-medium text-text placeholder-text/40 transition-all"
                required
              />
            </div>
            
            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-text/40">
                <Lock size={20} />
              </div>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full h-14 pl-12 pr-12 bg-background border border-border rounded-2xl focus:ring-2 focus:ring-primary font-medium text-text placeholder-text/40 transition-all"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-text/40 hover:text-text transition-colors"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {error && (
            <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm font-bold text-center">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full h-14 bg-primary text-white rounded-2xl font-bold text-lg hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isLoading ? <Loader2 className="animate-spin" /> : (
              <>
                Sign In <ArrowRight size={20} />
              </>
            )}
          </button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-text/60 font-medium">
            New to SocialConnect?{' '}
            <Link to="/register" className="text-primary font-bold hover:underline">
              Create Account
            </Link>
          </p>
          <button 
            type="button"
            onClick={() => {
              if (confirm('This will clear all local data including your current session. Continue?')) {
                Object.keys(localStorage).forEach(key => {
                  if (key.startsWith('socialconnect_')) localStorage.removeItem(key);
                });
                window.location.reload();
              }
            }}
            className="mt-4 text-xs text-text/40 hover:text-red-500 transition-colors font-medium"
          >
            System reset (Clear all dummy data)
          </button>
        </div>
      </div>
    </div>
  );
};
