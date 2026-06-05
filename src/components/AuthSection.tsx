/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Shield, Mail, Lock, Eye, EyeOff, Sparkles, ArrowRight, ShieldCheck, Bolt, User } from 'lucide-react';
import { apiRequest } from '../config/api';

interface AuthSectionProps {
  onLoginSuccess: (email: string, name: string, role: string, token: string, status: string) => void;
  isLoggedIn: boolean;
  onLogout: () => void;
}

export default function AuthSection({ onLoginSuccess, isLoggedIn, onLogout }: AuthSectionProps) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || (isRegistering && !name)) {
      setErrorMessage('Verification parameters are required to authenticate.');
      return;
    }

    if (!email.includes('@')) {
      setErrorMessage('VPA email signature address format is invalid.');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      if (isRegistering) {
        await apiRequest('/auth/register', {
          method: 'POST',
          body: JSON.stringify({ name, email, password, phone: '' })
        });
        setIsRegistering(false);
        setErrorMessage('Registration successful. Please sign in.');
      } else {
        const data = await apiRequest('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password })
        });
        onLoginSuccess(data.user.email, data.user.name, data.user.role, data.token, data.user.account_status);
      }
    } catch (error: any) {
      console.error(error);
      setErrorMessage(error.message || 'SecurePay AI server temporarily unavailable.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto animate-scale-up py-4 pb-20 justify-center flex flex-col items-center">
      
      {/* Brand Identity */}
      <header className="flex flex-col items-center mb-8 font-geist text-center">
        <div className="flex items-center gap-2 mb-2">
          <Shield className="w-10 h-10 text-[#0070FF] fill-[#0070FF]/15 animate-pulse" />
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white">
            SecurePay AI
          </h1>
        </div>
        <p className="text-on-surface-variant text-xs uppercase tracking-[0.2em] font-bold">
          Vigilant Fraud Detection Intelligence
        </p>
      </header>

      {isLoggedIn ? (
        <div className="glass-card rounded-[32px] p-8 text-center space-y-6 w-full font-geist">
          <div className="w-16 h-16 rounded-full bg-[#00f4fe]/10 flex items-center justify-center border border-[#63f7ff]/20 mx-auto">
            <ShieldCheck className="w-8 h-8 text-[#00f4fe]" />
          </div>
          
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-white">Node Securely Authenticated</h2>
            <p className="text-xs text-on-surface-variant/80 font-sans max-w-xs mx-auto">
              Your active agent credential node is fully connected. Zero threat vulnerabilities detected inside sandbox client scope.
            </p>
          </div>

          <button
            onClick={onLogout}
            className="w-full mt-4 py-3 bg-[#93000a] hover:bg-[#ffb4ab]/10 border border-[#ffb4ab]/20 text-[#ffdeda] rounded-xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
          >
            Revoke Node Authentication
          </button>
        </div>
      ) : (
        <div className="glass-card rounded-[30px] p-6 md:p-8 w-full border border-white/10">
          <div className="mb-6 font-geist flex justify-between items-end">
            <div>
              <h2 className="text-xl font-extrabold text-white mb-1.5 focus:outline-none">
                {isRegistering ? 'Create Node' : 'Welcome Back'}
              </h2>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                {isRegistering ? 'Register new credentials to access the secure monitor.' : 'Enter your credential keys to access the secure monitor node.'}
              </p>
            </div>
          </div>

          {errorMessage && (
            <div className={`border text-xs font-semibold p-3.5 rounded-xl mb-4 text-left ${errorMessage.includes('successful') ? 'bg-[#003739]/30 border-[#63f7ff]/30 text-[#00f4fe]' : 'bg-[#93000a]/20 border-[#ffb4ab]/25 text-[#ffb4ab]'}`}>
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {isRegistering && (
              <div className="space-y-1.5">
                <label className="text-[10px] font-geist font-extrabold text-on-surface-variant tracking-wider uppercase ml-1 block">
                  FULL NAME
                </label>
                
                <div className="relative flex items-center bg-surface-container-lowest/50 border border-white/10 rounded-xl px-4 py-3 focus-within:border-[#00dce5] focus-within:shadow-[0_0_15px_rgba(0,220,229,0.25)] transition-all">
                  <User className="w-4 h-4 text-on-surface-variant mr-3 shrink-0" />
                  <input
                    type="text"
                    required
                    placeholder="Agent Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-transparent border-none p-0 text-xs font-geist text-white focus:outline-none focus:ring-0 placeholder:text-on-surface-variant/30"
                  />
                </div>
              </div>
            )}

            {/* Email field */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-geist font-extrabold text-on-surface-variant tracking-wider uppercase ml-1 block">
                AUTHENTICATION EMAIL
              </label>
              
              <div className="relative flex items-center bg-surface-container-lowest/50 border border-white/10 rounded-xl px-4 py-3 focus-within:border-[#00dce5] focus-within:shadow-[0_0_15px_rgba(0,220,229,0.25)] transition-all">
                <Mail className="w-4 h-4 text-on-surface-variant mr-3 shrink-0" />
                <input
                  type="email"
                  required
                  placeholder="agent@securepay.ai"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-transparent border-none p-0 text-xs font-geist text-white focus:outline-none focus:ring-0 placeholder:text-on-surface-variant/30"
                />
              </div>
            </div>

            {/* Password secure key field */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center ml-1">
                <label className="text-[10px] font-geist font-extrabold text-on-surface-variant tracking-wider uppercase">
                  SECURE KEY
                </label>
              </div>

              <div className="relative flex items-center bg-surface-container-lowest/50 border border-white/10 rounded-xl px-4 py-3 focus-within:border-[#00dce5] focus-within:shadow-[0_0_15px_rgba(0,220,229,0.25)] transition-all">
                <Lock className="w-4 h-4 text-on-surface-variant mr-3 shrink-0" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-transparent border-none p-0 text-xs font-mono text-white focus:outline-none focus:ring-0 placeholder:text-on-surface-variant/30"
                />
                
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-on-surface-variant/60 hover:text-white shrink-0 p-0.5"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={isLoading}
              className={`shimmer-btn w-full bg-[#0070FF] hover:scale-[1.01] active:scale-[0.98] text-white font-geist font-bold text-xs uppercase tracking-wider py-4 mt-6 rounded-xl shadow-[0_0_20px_rgba(0,112,255,0.4)] flex items-center justify-center gap-1.5 cursor-pointer ${isLoading ? 'opacity-50' : ''}`}
            >
              {isLoading ? 'Processing...' : (isRegistering ? 'Register Node' : 'Sign In Node')}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-8 text-center text-xs font-sans text-on-surface-variant">
            {isRegistering ? 'Already have an account? ' : 'New here? '}
            <a 
              href="#" 
              onClick={(e) => {
                e.preventDefault();
                setIsRegistering(!isRegistering);
                setErrorMessage(null);
              }}
              className="text-[#0070FF] font-bold hover:underline"
            >
              {isRegistering ? 'Sign In' : 'Create an account'}
            </a>
          </div>
        </div>
      )}

      {/* ISO regulatory compliance footer badges */}
      <footer className="mt-8 flex justify-center items-center gap-4 opacity-40 hover:opacity-80 transition-opacity font-geist text-[9px] font-bold tracking-widest text-on-surface-variant uppercase">
        <span className="flex items-center gap-1.5 border-r border-white/10 pr-4">
          <ShieldCheck className="w-3.5 h-3.5 text-[#00f4fe]" />
          ISO 27001 SECURED
        </span>
        <span className="flex items-center gap-1.5">
          <Bolt className="w-3.5 h-3.5 text-[#b56eff]" />
          AI POWERED LABS
        </span>
      </footer>

    </div>
  );
}
