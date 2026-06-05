/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Shield, Menu, User, LogOut } from 'lucide-react';

interface HeaderProps {
  currentView: string;
  setView: (view: string) => void;
  isLoggedIn: boolean;
  username: string;
  onLogout: () => void;
  onLoginClick: () => void;
}

export default function Header({
  currentView,
  setView,
  isLoggedIn,
  username,
  onLogout,
  onLoginClick,
}: HeaderProps) {
  return (
    <header className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-xl border-b border-white/10 shadow-[0px_0px_30px_rgba(0,0,0,0.5)]">
      <div className="flex justify-between items-center h-16 px-6 md:px-12 w-full">
        {/* Brand identity */}
        <div 
          onClick={() => setView('overview')} 
          className="flex items-center gap-2 cursor-pointer group"
        >
          <Shield className="w-8 h-8 text-[#0070FF] fill-[#0070FF]/15 group-hover:scale-110 transition-transform" />
          <span className="text-xl font-geist font-extrabold tracking-tight text-[#b0c6ff] group-hover:text-white transition-colors">
            SecurePay AI
          </span>
        </div>

        {/* Desktop navbar navigation links matching mock layouts */}
        <nav className="hidden md:flex gap-8 items-center font-geist">
          <button
            onClick={() => setView('overview')}
            className={`text-sm font-semibold uppercase tracking-wider transition-colors ${
              currentView === 'overview'
                ? 'text-[#b0c6ff]'
                : 'text-[#c2c6d8] hover:text-white hover:bg-white/5 px-3 py-1.5 rounded-lg'
            }`}
          >
            Overview
          </button>
          
          <button
            onClick={() => setView('dashboard')}
            className={`text-sm font-semibold uppercase tracking-wider transition-colors ${
              currentView === 'dashboard'
                ? 'text-[#b0c6ff]'
                : 'text-[#c2c6d8] hover:text-white hover:bg-white/5 px-3 py-1.5 rounded-lg'
            }`}
          >
            Dashboard
          </button>

          <button
            onClick={() => setView('simulate')}
            className={`text-sm font-semibold uppercase tracking-wider transition-colors ${
              currentView === 'simulate'
                ? 'text-[#b0c6ff]'
                : 'text-[#c2c6d8] hover:text-white hover:bg-white/5 px-3 py-1.5 rounded-lg'
            }`}
          >
            Simulate
          </button>

          <button
            onClick={() => setView('history')}
            className={`text-sm font-semibold uppercase tracking-wider transition-colors ${
              currentView === 'history'
                ? 'text-[#b0c6ff]'
                : 'text-[#c2c6d8] hover:text-white hover:bg-white/5 px-3 py-1.5 rounded-lg'
            }`}
          >
            History
          </button>

          <button
            onClick={() => setView('admin')}
            className={`text-sm font-semibold uppercase tracking-wider transition-colors ${
              currentView === 'admin'
                ? 'text-[#b0c6ff]'
                : 'text-[#c2c6d8] hover:text-white hover:bg-white/5 px-3 py-1.5 rounded-lg'
            }`}
          >
            Global Map
          </button>
        </nav>

        {/* Profile Action / Login buttons */}
        <div className="flex items-center gap-4">
          {isLoggedIn ? (
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex flex-col text-right font-geist">
                <span className="text-xs font-semibold text-[#e5e2e3] uppercase tracking-wider">
                  {username}
                </span>
                <span className="text-[10px] text-[#00dce5] uppercase font-mono tracking-widest leading-none">
                  Live Agent
                </span>
              </div>
              <div 
                onClick={() => setView('auth')}
                className="w-9 h-9 rounded-full border border-primary/30 flex items-center justify-center overflow-hidden cursor-pointer hover:border-white transition-all hover:scale-105"
                title="View Account secure credentials"
              >
                <img 
                  alt="User Profile" 
                  className="w-full h-full object-cover" 
                  referrerPolicy="no-referrer"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuDU9blW_JL1B3yWhyIhiH47I_cvghh7g6FUcJivBOWYVNXb7VO81cXII5NSFTAf-zjGa75Xl5S6jeKh7E8dVTamTlSMmFpnUShEi2ruFhhAKDpQ9Syy34GVL8cXnmthfFPFvRt-mIqnnOl7dOnxFhKYLi6cRh30wO1_HgWQWr1rQz9PnlT6wQBSLf1igLuwv3Fvee8sB8TKFK7CHRpIqwP9ZYnwPsjqYYwr-BWLrFzjY4wFIbwtfxvEcptkLZSbtL-ymPFUguuqfgm6"
                />
              </div>
              <button 
                onClick={onLogout}
                className="text-[#c2c6d8] hover:text-[#ffb4ab] transition-colors p-1"
                title="Logout current node"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={onLoginClick}
              className="bg-[#0070FF] hover:scale-95 hover:bg-[#0058cb] transition-all text-white font-semibold font-geist px-4 py-1.5 rounded-xl text-sm"
            >
              Sign In
            </button>
          )}

          {/* Mobile menu trigger */}
          <button 
            className="md:hidden text-[#e5e2e3] hover:text-white"
            onClick={() => setView('dashboard')}
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </div>
    </header>
  );
}
