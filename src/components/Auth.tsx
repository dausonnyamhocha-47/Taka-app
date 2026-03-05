import React, { useState } from 'react';
import { User, Language, TRANSLATIONS } from '../types';
import { motion } from 'motion/react';
import { LogIn, UserPlus, AlertCircle } from 'lucide-react';

interface AuthProps {
  lang: Language;
  onLogin: (user: User) => void;
}

export default function Auth({ lang, onLogin }: AuthProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const t = TRANSLATIONS[lang];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      if (isLogin) {
        // Basic validation for login too, though server handles it
        if (username.length < 3 || username.length > 10 || !/^[a-zA-Z]+$/.test(username)) {
          setError(lang === 'sw' ? 'Jina la mtumiaji si sahihi (herufi 3-10 pekee)' : 'Invalid username (3-10 characters only)');
          return;
        }

        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password })
        });
        
        if (response.ok) {
          const user = await response.json();
          onLogin(user);
        } else {
          setError(t.authError);
        }
      } else {
        // Registration Validation
        const usernameRegex = /^[a-zA-Z]{3,10}$/;
        const passwordRegex = /^(?=.*[a-zA-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>]).{4,}$/;

        if (!usernameRegex.test(username)) {
          setError(lang === 'sw' ? 'Jina lazima liwe na herufi 3-10 pekee' : 'Username must be 3-10 letters only');
          return;
        }

        if (!passwordRegex.test(password)) {
          setError(lang === 'sw' ? 'Nywila lazima iwe na herufi, namba na alama (angalau 4)' : 'Password must contain letters, numbers, and symbols (min 4)');
          return;
        }

        if (password !== confirmPassword) {
          setError(t.passMismatch);
          return;
        }
        
        const response = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password, role: 'user' })
        });

        if (response.ok) {
          const newUser = await response.json();
          onLogin(newUser);
        } else {
          const data = await response.json();
          setError(data.error || 'Registration failed');
        }
      }
    } catch (err) {
      setError('Network error');
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 space-y-6"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t.username}</label>
          <input 
            type="text" 
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t.password}</label>
          <input 
            type="password" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>
        {!isLogin && (
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t.confirmPassword}</label>
            <input 
              type="password" 
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>
        )}

        <div className="flex bg-slate-100 p-1 rounded-2xl mt-2">
          <button 
            type="button"
            onClick={() => setIsLogin(true)}
            className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${isLogin ? 'bg-white shadow-sm text-emerald-600' : 'text-slate-500'}`}
          >
            {t.login}
          </button>
          <button 
            type="button"
            onClick={() => setIsLogin(false)}
            className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${!isLogin ? 'bg-white shadow-sm text-emerald-600' : 'text-slate-500'}`}
          >
            {t.register}
          </button>
        </div>

        {error && (
          <div className="flex items-center gap-2 text-red-500 text-xs font-bold bg-red-50 p-3 rounded-xl border border-red-100">
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        <button 
          type="submit"
          className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold text-lg shadow-lg shadow-emerald-200 active:scale-95 transition-transform flex items-center justify-center gap-2"
        >
          {isLogin ? <LogIn size={20} /> : <UserPlus size={20} />}
          {isLogin ? t.login : t.register}
        </button>
      </form>
    </motion.div>
  );
}
