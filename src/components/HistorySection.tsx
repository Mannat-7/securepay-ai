/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Search, AlertTriangle, CheckCircle2, Clock, BarChart3, ShieldAlert } from 'lucide-react';
import { UpiTransaction, TransactionStatus } from '../types';

interface HistorySectionProps {
  transactions: UpiTransaction[];
  onSelectTransaction: (id: string) => void;
  setView: (view: string) => void;
}

export default function HistorySection({
  transactions,
  onSelectTransaction,
  setView,
}: HistorySectionProps) {
  const [localSearch, setLocalSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'BLOCKED' | 'SECURE' | 'REVIEWING'>('ALL');

  // Filter dynamic lists
  const filtered = transactions.filter((t) => {
    // Stage 1: Status chips
    if (statusFilter !== 'ALL' && t.status !== statusFilter) {
      return false;
    }
    
    // Stage 2: Search input
    const query = localSearch.toLowerCase();
    return (
      t.id.toLowerCase().includes(query) ||
      t.senderVpa.toLowerCase().includes(query) ||
      t.receiverVpa.toLowerCase().includes(query) ||
      t.location.toLowerCase().includes(query) ||
      t.amount.toString().includes(query)
    );
  });

  return (
    <div className="max-w-[1440px] mx-auto animate-fade-in pb-16">
      
      {/* Search & Filter Header Navigation */}
      <section className="mb-8">
        <div className="flex flex-col gap-6">
          <div className="relative group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-[#8c90a1] transition-colors group-focus-within:text-[#0070FF]" />
            <input
              type="text"
              placeholder="Search transaction signatures, VPA credentials, geolocation or volumes..."
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              className="w-full h-16 pl-14 pr-6 rounded-2xl bg-[#0a0a0b]/70 border border-white/10 text-sm font-sans focus:outline-none focus:ring-2 focus:ring-[#568dff] focus:border-transparent transition-all placeholder:text-[#8c90a1]/40"
            />
          </div>

          <div className="flex flex-wrap gap-3 items-center">
            <span className="text-[10px] font-geist font-bold text-[#c2c6d8]/60 uppercase tracking-[0.25em] mr-2">
              Filter By
            </span>

            {/* Chip knobs */}
            <button
              onClick={() => setStatusFilter('ALL')}
              className={`px-5 py-2 rounded-full font-geist font-bold text-[10px] tracking-wider uppercase transition-all cursor-pointer ${
                statusFilter === 'ALL'
                  ? 'bg-[#0070FF]/25 border border-[#0070FF] text-[#b0c6ff] font-bold scale-95'
                  : 'bg-[#0a0a0b]/70 border border-white/5 hover:bg-white/5 text-[#c2c6d8]'
              }`}
            >
              All Threads
            </button>
            <button
              onClick={() => setStatusFilter('BLOCKED')}
              className={`px-5 py-2 rounded-full font-geist font-bold text-[10px] tracking-wider uppercase transition-all cursor-pointer ${
                statusFilter === 'BLOCKED'
                  ? 'bg-[#93000a]/25 border border-[#ffb4ab] text-[#ffb4ab] font-bold scale-95'
                  : 'bg-[#0a0a0b]/70 border border-white/5 hover:bg-white/5 text-[#c2c6d8]'
              }`}
            >
              Fraudulent
            </button>
            <button
              onClick={() => setStatusFilter('SECURE')}
              className={`px-5 py-2 rounded-full font-geist font-bold text-[10px] tracking-wider uppercase transition-all cursor-pointer ${
                statusFilter === 'SECURE'
                  ? 'bg-[#00f4fe]/15 border border-[#63f7ff] text-[#00dce5] font-bold scale-95'
                  : 'bg-[#0a0a0b]/70 border border-white/5 hover:bg-white/5 text-[#c2c6d8]'
              }`}
            >
              Safe
            </button>
            <button
              onClick={() => setStatusFilter('REVIEWING')}
              className={`px-5 py-2 rounded-full font-geist font-bold text-[10px] tracking-wider uppercase transition-all cursor-pointer ${
                statusFilter === 'REVIEWING'
                  ? 'bg-[#b56eff]/15 border border-[#dcb8ff] text-[#dcb8ff] font-bold scale-95'
                  : 'bg-[#0a0a0b]/70 border border-white/5 hover:bg-white/5 text-[#c2c6d8]'
              }`}
            >
              Pending Heuristic
            </button>
          </div>
        </div>
      </section>

      {/* Main Row layout split: 8 columns table, 4 columns diagnostics cards */}
      <div className="grid grid-cols-12 gap-6">
        
        {/* Left Side: Cards transactions listings */}
        <div className="col-span-12 lg:col-span-8 flex flex-col gap-4">
          <div className="flex justify-between items-center mb-2 px-1">
            <h2 className="text-xl font-geist font-bold text-white leading-none">
              Vigilance Audit Ledger
            </h2>
            <span className="text-[10px] font-geist font-bold text-[#c2c6d8]/50 uppercase tracking-widest leading-none">
              Found {filtered.length} matching nodes
            </span>
          </div>

          {filtered.map((t) => (
            <div
              key={t.id}
              onClick={() => {
                onSelectTransaction(t.id);
                setView('alerts');
              }}
              className="glass-panel rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 group hover:scale-[1.01] hover:border-[#568dff]/40 transition-all duration-300 cursor-pointer relative overflow-hidden"
            >
              <div className="scanning-line opacity-0 group-hover:opacity-100 ease-in-out"></div>
              
              <div className="flex items-center gap-4">
                {/* Visual state indicator bounding box */}
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center border shrink-0 ${
                  t.status === 'BLOCKED'
                    ? 'bg-[#93000a]/15 text-[#ffb4ab] border-[#ffb4ab]/25'
                    : t.status === 'REVIEWING'
                    ? 'bg-[#b56eff]/15 text-[#dcb8ff] border-[#dcb8ff]/25'
                    : 'bg-[#00f4fe]/15 text-[#00dce5] border-[#63f7ff]/25'
                }`}>
                  {t.status === 'BLOCKED' ? (
                    <AlertTriangle className="w-5 h-5 animate-pulse" />
                  ) : t.status === 'REVIEWING' ? (
                    <Clock className="w-5 h-5 animate-bounce" />
                  ) : (
                    <CheckCircle2 className="w-5 h-5" />
                  )}
                </div>

                <div className="font-geist">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="text-lg font-black text-white leading-none">
                      ₹{t.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                    
                    {/* Status badge tags */}
                    {t.status === 'BLOCKED' ? (
                      <span className="text-[9px] font-extrabold bg-[#93000a]/15 border border-[#ffb4ab]/30 text-[#ffb4ab] px-2 py-0.5 rounded-full flex items-center gap-1">
                        <span className="w-1 h-1 rounded-full bg-[#ffb4ab] animate-ping"></span>
                        Anomaly detected
                      </span>
                    ) : t.status === 'REVIEWING' ? (
                      <span className="text-[9px] font-extrabold bg-[#b56eff]/15 border border-[#dcb8ff]/30 text-[#dcb8ff] px-2 py-0.5 rounded-full flex items-center gap-1">
                        <span className="w-1 h-1 rounded-full bg-[#dcb8ff]"></span>
                        Reviewing
                      </span>
                    ) : (
                      <span className="text-[9px] font-extrabold bg-[#00f4fe]/15 border border-[#63f7ff]/30 text-[#00dce5] px-2 py-0.5 rounded-full flex items-center gap-1">
                        <span className="w-1 h-1 rounded-full bg-[#00dce5]"></span>
                        Secure
                      </span>
                    )}
                  </div>
                  
                  <p className="text-xs text-[#c2c6d8] font-semibold mt-0.5">
                    upi-id: <span className="font-mono text-[11px] text-[#b0c6ff]/90">{t.senderVpa}</span>
                  </p>
                </div>
              </div>

              {/* Timestamp descriptions layout right column */}
              <div className="flex flex-col md:items-end md:text-right font-geist">
                <p className="text-xs font-semibold text-white">
                  {t.date} • {t.time}
                </p>
                
                {t.status === 'BLOCKED' ? (
                  <p className="text-[10px] font-bold text-[#ffb4ab]/85 uppercase mt-1 leading-none tracking-wider">
                    Diagnostic Risk: {t.riskScore}%
                  </p>
                ) : t.status === 'REVIEWING' ? (
                  <p className="text-[10px] font-bold text-[#dcb8ff]/85 uppercase mt-1 leading-none tracking-wider">
                    Risk metrics: {t.riskScore}%
                  </p>
                ) : (
                  <p className="text-[10px] font-bold text-[#63f7ff]/85 uppercase mt-1 leading-none tracking-wider">
                    Verified entity checks
                  </p>
                )}
              </div>
            </div>
          ))}

          {filtered.length === 0 && (
            <div className="glass-panel rounded-2xl p-16 text-center text-[#c2c6d8]/30 text-sm font-sans italic">
              No live audits recorded aligning with filter metrics.
            </div>
          )}
        </div>

        {/* Right Side: Analytical Bento box components for desktop view */}
        <div className="hidden lg:col-span-4 lg:flex flex-col gap-6">
          
          <div className="glass-panel p-6 rounded-3xl relative overflow-hidden">
            <h3 className="text-base font-geist font-bold text-white mb-4">
              Real-time Risk Analytics
            </h3>
            
            <div className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-1 text-[10px] font-geist font-bold text-[#c2c6d8] tracking-wider uppercase">
                  <span>Fraud Containment Rate</span>
                  <span className="text-[#00f4fe] font-mono">99.4%</span>
                </div>
                <div className="h-1.5 w-full bg-[#1c1b1c] rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-[#0070FF] to-[#00f4fe] w-[99.4%] shadow-[0_0_8px_#0070FF]"></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1 text-[10px] font-geist font-bold text-[#c2c6d8] tracking-wider uppercase">
                  <span>Average Response latency</span>
                  <span className="text-[#00f4fe] font-mono">142ms</span>
                </div>
                <div className="h-1.5 w-full bg-[#1c1b1c] rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-[#0070FF] to-[#00f4fe] w-[75%] shadow-[0_0_8px_#0070FF]"></div>
                </div>
              </div>
            </div>

            <button
              onClick={() => setView('dashboard')}
              className="mt-6 w-full py-3.5 bg-white/5 border border-white/15 text-white hover:bg-white/10 rounded-xl font-geist font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <BarChart3 className="w-4 h-4 text-[#00f4fe]" />
              Detailed Report Overview
            </button>
          </div>

          {/* Secure circuit monitoring telemetry photo */}
          <div className="glass-panel rounded-3xl overflow-hidden hover:border-[#568dff]/20 duration-300">
            <img 
              alt="Cyber Vector Telemetry Image" 
              className="w-full h-44 object-cover grayscale opacity-30 group-hover:scale-105 duration-700 select-none"
              referrerPolicy="no-referrer"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCtDl6BSda9Bha_XEagzmZQNVDW3b3qcLlM9BKNxBym2jtXzSwIcFSuCCSbpG5V9puHDEuTqMqZD7yRj9YSJTgQEL3jxZSpDoZunvaYD57eJU0omIPrruF2NCcg5Fc1Ju19_rydbYetpjGBJWs-NtUOdUGta38smhurExekQbcNBd061faPPK3H1PVao50zfCJQR7K4p60A6SQIHXQqg3WCwzX-tyzkKaoViUhJJukvpdEuzQxNP_m83RUx5OrpwRbf6Wgzp3QyTA1C"
            />
            <div className="p-5 font-geist">
              <h4 className="text-sm font-bold text-white mb-1">Dual-Node Shield Active</h4>
              <p className="text-xs text-[#c2c6d8]/70 font-sans leading-relaxed">
                Our secure gateway executes continuous regression diagnostics across 1,242 active edge nodes.
              </p>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
