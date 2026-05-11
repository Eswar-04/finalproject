import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { Mail, Lock, User, Loader2, ArrowRight, Sparkles, AlertOctagon, X, Eye, EyeOff } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { registerUser } from '../../services/auth';

export const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isBanned, setIsBanned] = useState(false);
  const { dispatch } = useApp();
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setIsBanned(false);

    try {
      // Use the auth service to register
      const newUser = registerUser(name, email, password);
      
      // Update app state
      dispatch({ type: 'ADD_USER', payload: newUser });
      dispatch({ type: 'LOGIN', payload: newUser });
      
      // Redirect to home
      navigate('/');
    } catch (err: any) {
      if (err.message === 'ACCOUNT_BANNED') {
        setIsBanned(true);
      } else {
        setError(err.message || 'Registration failed');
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
                The identifier "{name || email}" is associated with a banned account.
              </p>
              <p className="text-red-600 text-sm font-medium">
                SocialConnect maintains a zero-tolerance policy for persistent toxic behavior. Banned users are not permitted to create new accounts using these credentials.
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
      <div className="bg-surface rounded-[2rem] shadow-xl p-8 w-full max-w-md relative overflow-hidden border border-border">
        {/* Decorative background element */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -mr-20 -mt-20 blur-3xl pointer-events-none"></div>

        <div className="text-center mb-8 relative z-10">
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20 mx-auto mb-6">
            <Sparkles className="text-white" size={32} />
          </div>
          <h1 className="text-3xl font-black text-text tracking-tight mb-2">Join SocialConnect</h1>
          <p className="text-text/60 font-medium">Start your positive social journey today</p>
        </div>

        <form onSubmit={handleRegister} className="space-y-6 relative z-10">
          <div className="space-y-4">
            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-text/40">
                <User size={20} />
              </div>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Username (unique)"
                className="w-full h-14 pl-12 pr-4 bg-background border border-border rounded-2xl focus:ring-2 focus:ring-primary font-medium text-text placeholder-text/40 transition-all"
                required
                minLength={3}
              />
            </div>

            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-text/40">
                <Mail size={20} />
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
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
                placeholder="Password (min 6 chars)"
                className="w-full h-14 pl-12 pr-12 bg-background border border-border rounded-2xl focus:ring-2 focus:ring-primary font-medium text-text placeholder-text/40 transition-all"
                required
                minLength={6}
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
                Create Account <ArrowRight size={20} />
              </>
            )}
          </button>
        </form>

        <div className="mt-8 text-center relative z-10">
          <p className="text-text/60 font-medium">
            Already have an account?{' '}
            <Link to="/login" className="text-primary font-bold hover:underline">
              Sign In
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
            Trouble registering? Reset System
          </button>
        </div>
      </div>
    </div>
  );
};
