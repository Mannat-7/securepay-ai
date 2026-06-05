/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LayoutGrid, AlertTriangle, ShieldCheck, History, Radio } from 'lucide-react';

interface BottomNavProps {
  currentView: string;
  setView: (view: string) => void;
  blockedCount: number;
}

export default function BottomNav({ currentView, setView, blockedCount }: BottomNavProps) {
  return (
    <nav className="md:hidden fixed bottom-0 w-full z-50 bg-[#050505]/95 backdrop-blur-2xl border-t border-white/10 flex justify-around items-center h-20 pb-safe px-2 shadow-[0_-4px_20px_rgba(0,0,0,0.4)] rounded-t-xl">
      {/* Dashboard */}
      <button
        onClick={() => setView('dashboard')}
        className={`flex flex-col items-center justify-center py-2 px-3 rounded-xl transition-all ${
          currentView === 'dashboard'
            ? 'bg-[#568dff]/20 text-[#b0c6ff]'
            : 'text-[#c2c6d8]/60 hover:text-[#b0c6ff]'
        }`}
      >
        <LayoutGrid className="w-5 h-5 mb-0.5" />
        <span className="text-[10px] font-geist font-bold uppercase tracking-widest">Dash</span>
      </button>

      {/* Simulate */}
      <button
        onClick={() => setView('simulate')}
        className={`flex flex-col items-center justify-center py-2 px-3 rounded-xl transition-all ${
          currentView === 'simulate'
            ? 'bg-[#568dff]/20 text-[#b0c6ff]'
            : 'text-[#c2c6d8]/60 hover:text-[#b0c6ff]'
        }`}
      >
        <Radio className="w-5 h-5 mb-0.5" />
        <span className="text-[10px] font-geist font-bold uppercase tracking-widest">Simulate</span>
      </button>

      {/* Alerts / Live Alert Detail */}
      <button
        onClick={() => setView('alerts')}
        className={`flex flex-col items-center justify-center py-2 px-3 rounded-xl transition-all relative ${
          currentView === 'alerts'
            ? 'bg-[#568dff]/20 text-[#b0c6ff]'
            : 'text-[#c2c6d8]/60 hover:text-[#b0c6ff]'
        }`}
      >
        {blockedCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-[#ffb4ab] text-[#690005] font-bold text-[9px] px-1.5 py-0.5 rounded-full scale-90 animate-pulse">
            {blockedCount}
          </span>
        )}
        <AlertTriangle className="w-5 h-5 mb-0.5" />
        <span className="text-[10px] font-geist font-bold uppercase tracking-widest">Alerts</span>
      </button>

      {/* History */}
      <button
        onClick={() => setView('history')}
        className={`flex flex-col items-center justify-center py-2 px-3 rounded-xl transition-all ${
          currentView === 'history'
            ? 'bg-[#568dff]/20 text-[#b0c6ff]'
            : 'text-[#c2c6d8]/60 hover:text-[#b0c6ff]'
        }`}
      >
        <History className="w-5 h-5 mb-0.5" />
        <span className="text-[10px] font-geist font-bold uppercase tracking-widest">History</span>
      </button>

      {/* Admin Map */}
      <button
        onClick={() => setView('admin')}
        className={`flex flex-col items-center justify-center py-2 px-3 rounded-xl transition-all ${
          currentView === 'admin'
            ? 'bg-[#568dff]/20 text-[#b0c6ff]'
            : 'text-[#c2c6d8]/60 hover:text-[#b0c6ff]'
        }`}
      >
        <ShieldCheck className="w-5 h-5 mb-0.5" />
        <span className="text-[10px] font-geist font-bold uppercase tracking-widest">Admin</span>
      </button>
    </nav>
  );
}
