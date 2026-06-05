/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Wallet, ShieldAlert, ShieldCheck, Search, TrendingUp, Brain, FileSpreadsheet, Shield } from 'lucide-react';
import { UpiTransaction } from '../types';

interface DashboardSectionProps {
  transactions: UpiTransaction[];
  onSelectTransaction: (id: string) => void;
  setView: (view: string) => void;
  activeRate: number;
}

export default function DashboardSection({
  transactions,
  onSelectTransaction,
  setView,
  activeRate,
}: DashboardSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [trendTimeframe, setTrendTimeframe] = useState<'LIVE' | '1H' | '24H'>('LIVE');
  const [opsRate, setOpsRate] = useState(78);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  // Micro-interaction: fluctuate AI OPS rate slightly to mock live computation
  useEffect(() => {
    const timer = setInterval(() => {
      setOpsRate((prev) => {
        const offset = Math.floor(Math.random() * 5) - 2;
        const next = prev + offset;
        return next < 60 ? 60 : next > 95 ? 95 : next;
      });
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  // Filter recent activity table via search input
  const filteredTransactions = transactions.filter((t) => {
    const query = searchQuery.toLowerCase();
    return (
      t.id.toLowerCase().includes(query) ||
      t.receiverVpa.toLowerCase().includes(query) ||
      t.senderVpa.toLowerCase().includes(query) ||
      t.amount.toString().includes(query)
    );
  });

  // Calculate high-fidelity stats dynamically
  const fraudCount = transactions.filter((t) => t.status === 'BLOCKED').length;
  const safeCount = transactions.filter((t) => t.status === 'SECURE').length;
  const totalCount = transactions.length;
  const accuracyRate = totalCount > 0 ? ((safeCount / (safeCount + fraudCount)) * 100).toFixed(1) : "99.9";

  // SVG Chart points coordinate generator based on timeframe
  const chartPoints: { [key: string]: Array<{ x: number; y: number; val: number; label: string }> } = {
    LIVE: [
      { x: 0, y: 240, val: 12, label: "00:00" },
      { x: 120, y: 220, val: 24, label: "04:00" },
      { x: 240, y: 150, val: 45, label: "08:00" },
      { x: 360, y: 180, val: 32, label: "12:00" },
      { x: 480, y: 230, val: 15, label: "16:00" },
      { x: 600, y: 110, val: 87, label: "20:00" },
      { x: 720, y: 170, val: 56, label: "Now" },
    ],
    '1H': [
      { x: 0, y: 190, val: 30, label: "10m ago" },
      { x: 120, y: 230, val: 18, label: "20m ago" },
      { x: 240, y: 110, val: 82, label: "30m ago" },
      { x: 360, y: 210, val: 24, label: "40m ago" },
      { x: 480, y: 130, val: 78, label: "50m ago" },
      { x: 600, y: 240, val: 10, label: "55m ago" },
      { x: 720, y: 150, val: 68, label: "Now" },
    ],
    '24H': [
      { x: 0, y: 150, val: 40, label: "Mon" },
      { x: 120, y: 210, val: 22, label: "Tue" },
      { x: 240, y: 180, val: 31, label: "Wed" },
      { x: 360, y: 90, val: 92, label: "Thu" },
      { x: 480, y: 220, val: 19, label: "Fri" },
      { x: 600, y: 240, val: 8, label: "Sat" },
      { x: 720, y: 130, val: 75, label: "Sun" },
    ]
  };

  const points = chartPoints[trendTimeframe];
  const pathString = points.reduce((path, p, i) => {
    return i === 0 ? `M ${p.x} ${p.y}` : `${path} Q ${(points[i - 1].x + p.x) / 2} ${points[i - 1].y}, ${p.x} ${p.y}`;
  }, "");

  const fillPathString = `${pathString} L ${points[points.length - 1].x} 300 L 0 300 Z`;

  // Calculated ring offset for AI Monitoring circle
  const strokeDashoffset = 502 - (502 * opsRate) / 100;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Top section overview summary text */}
      <header className="space-y-1">
        <h1 className="text-3xl md:text-4xl font-geist font-extrabold text-white tracking-tight">
          System Overview
        </h1>
        <p className="text-sm md:text-base text-on-surface-variant max-w-2xl font-sans">
          Hyper-vigilant AI monitoring active. Analyzing <span className="text-[#00dce5] font-mono font-bold animate-pulse">{activeRate.toLocaleString()}</span> transactions per second across global UPI endpoints.
        </p>
      </header>

      {/* Metrics Row Layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: Total Transactions */}
        <div 
          onClick={() => setView('history')}
          className="glass-panel p-6 rounded-2xl relative overflow-hidden group hover:scale-[1.03] hover:border-[#b0c6ff]/45 cursor-pointer transition-all duration-300"
        >
          <div className="shimmer absolute inset-0 pointer-events-none" />
          <div className="flex justify-between items-start mb-3">
            <span className="text-[10px] font-geist font-bold text-[#c2c6d8] tracking-[0.12em]">
              TOTAL TRANSACTIONS
            </span>
            <Wallet className="w-5 h-5 text-[#b0c6ff]" />
          </div>
          <div className="text-3xl font-geist font-black text-[#b0c6ff] mb-1">
            {totalCount}.2M
          </div>
          <div className="flex items-center gap-1.5 text-xs text-[#00f4fe] font-mono">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>+12.4% vs last hour</span>
          </div>
        </div>

        {/* Card 2: Fraud Detected */}
        <div 
          onClick={() => {
            const blocked = transactions.find(t => t.status === 'BLOCKED');
            if (blocked) {
              onSelectTransaction(blocked.id);
            }
            setView('alerts');
          }}
          className="glass-panel p-6 rounded-2xl relative overflow-hidden group hover:scale-[1.03] border-[#ffb4ab]/20 hover:border-[#ffb4ab]/60 cursor-pointer transition-all duration-300"
        >
          <div className="flex justify-between items-start mb-3">
            <span className="text-[10px] font-geist font-bold text-[#c2c6d8] tracking-[0.12em]">
              FRAUD DETECTED
            </span>
            <ShieldAlert className="w-5 h-5 text-[#ffb4ab]" />
          </div>
          <div className="text-3xl font-geist font-black text-[#ffb4ab] mb-1">
            {fraudCount * 14}
          </div>
          <div className="flex items-center gap-2 text-xs text-[#ffb4ab] font-mono leading-none">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#ffb4ab] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#ffb4ab]"></span>
            </span>
            <span>{fraudCount} Urgent threats isolated</span>
          </div>
          <div className="absolute bottom-0 left-0 h-1 bg-[#ffb4ab] w-1/3"></div>
        </div>

        {/* Card 3: Safe Transactions */}
        <div 
          onClick={() => {
            setView('history');
          }}
          className="glass-panel p-6 rounded-2xl relative overflow-hidden group hover:scale-[1.03] border-[#00f4fe]/20 hover:border-[#00f4fe]/60 cursor-pointer transition-all duration-300"
        >
          <div className="flex justify-between items-start mb-3">
            <span className="text-[10px] font-geist font-bold text-[#c2c6d8] tracking-[0.12em]">
              SAFE TRANSACTIONS
            </span>
            <ShieldCheck className="w-5 h-5 text-[#00f4fe]" />
          </div>
          <div className="text-3xl font-geist font-black text-[#00f4fe] mb-1">
            {accuracyRate}%
          </div>
          <div className="flex items-center gap-1.5 text-xs text-[#c2c6d8]/70 font-mono">
            <span>Average risk score: 0.04</span>
          </div>
          <div className="absolute bottom-0 left-0 h-1 bg-[#00f4fe] w-full"></div>
        </div>
      </div>

      {/* Main Content Grid layouts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Fraud Trend Vector Curve Chart */}
        <div className="lg:col-span-8 glass-panel p-6 rounded-2xl flex flex-col justify-between min-h-[400px]">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <div>
              <h3 className="text-lg font-geist font-bold text-white leading-tight">
                Fraud Trend Curve
              </h3>
              <p className="text-[10px] font-geist font-bold text-[#c2c6d8]/50 uppercase tracking-[0.15em] mt-0.5">
                Real-Time Risk Propagation Vectors
              </p>
            </div>
            
            {/* Filter chips navigation */}
            <div className="flex gap-1.5 bg-surface-container-lowest/50 p-1 rounded-xl border border-white/5 shrink-0 self-end sm:self-auto">
              {(['LIVE', '1H', '24H'] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setTrendTimeframe(mode)}
                  className={`px-3 py-1 text-[10px] font-geist font-extrabold rounded-lg tracking-wider transition-all cursor-pointer ${
                    trendTimeframe === mode
                      ? 'bg-[#0070FF]/20 text-[#b0c6ff] border border-[#0070FF]/30 font-extrabold scale-95'
                      : 'text-[#c2c6d8]/60 hover:text-white hover:bg-[#353436]/20'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          {/* Render Area Plot using clean inline SVGs */}
          <div className="flex-grow relative h-56 w-full">
            <svg 
              className="w-full h-full overflow-visible" 
              viewBox="0 0 720 300" 
              preserveAspectRatio="none"
              aria-label="Interactive Fraud Trend Area Chart"
            >
              <defs>
                <linearGradient id="chartGradient" x1="0%" x2="0%" y1="0%" y2="100%">
                  <stop offset="0%" stopColor="#00f4fe" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#00f4fe" stopOpacity="0" />
                </linearGradient>
                <filter id="glow-effect" x="-10%" y="-10%" width="120%" height="120%">
                  <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                  <feMerge>
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/>
                  </feMerge>
                </filter>
              </defs>

              {/* Grid Lines */}
              <line x1="0" y1="50" x2="720" y2="50" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
              <line x1="0" y1="125" x2="720" y2="125" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
              <line x1="0" y1="200" x2="720" y2="200" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
              <line x1="0" y1="275" x2="720" y2="275" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />

              {/* Gradient Fill under spline curve */}
              <path d={fillPathString} fill="url(#chartGradient)" className="transition-all duration-700 ease-in-out" />

              {/* Glowing spline curve */}
              <path 
                d={pathString} 
                fill="none" 
                filter="url(#glow-effect)" 
                stroke="#00f4fe" 
                strokeWidth="3.5" 
                className="transition-all duration-700 ease-in-out" 
              />

              {/* Interactive Hover nodes */}
              {points.map((p, idx) => (
                <g 
                  key={idx} 
                  onMouseEnter={() => setHoverIndex(idx)} 
                  onMouseLeave={() => setHoverIndex(null)}
                  className="cursor-pointer"
                >
                  <circle 
                    cx={p.x} 
                    cy={p.y} 
                    r={hoverIndex === idx ? "8" : "4"} 
                    fill="#00f4fe" 
                    className="transition-all duration-300"
                  />
                  {hoverIndex === idx && (
                    <circle 
                      cx={p.x} 
                      cy={p.y} 
                      r="16" 
                      fill="none" 
                      stroke="#00f4fe" 
                      strokeWidth="1" 
                      className="animate-ping"
                    />
                  )}
                </g>
              ))}
            </svg>

            {/* Dynamic tooltips on hovering nodes */}
            {hoverIndex !== null && points[hoverIndex] && (
              <div 
                className="absolute bg-[#201f20]/95 border border-white/10 rounded-lg p-2.5 shadow-xl glass-panel text-xs text-left pointer-events-none z-15"
                style={{
                  left: `${(points[hoverIndex].x / 720) * 88}%`,
                  top: `${(points[hoverIndex].y / 300) * 110 - 45}px`
                }}
              >
                <div className="font-semibold text-white">Risk Node: {points[hoverIndex].val}%</div>
                <div className="text-[10px] text-on-surface-variant font-mono mt-0.5">
                  Interval: {points[hoverIndex].label}
                </div>
              </div>
            )}

            {/* Top Indicator overlay */}
            <div className="absolute top-2 right-2 p-2 bg-gradient-to-r from-surface-container-highest/60 to-surface-container-highest/20 backdrop-blur-md rounded-lg border border-white/10 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-[#00f4fe] rounded-full animate-pulse"></span>
              <span className="text-[10px] font-semibold text-[#00f4fe] font-mono leading-none">
                Peak detected: 02:44 AM (Risk 87%)
              </span>
            </div>
          </div>

          {/* Bottom axis markers */}
          <div className="grid grid-cols-7 mt-4 pt-4 border-t border-white/5 text-center">
            {points.map((p, idx) => (
              <span key={idx} className="text-[10px] font-bold font-geist text-[#c2c6d8]/40">
                {p.label}
              </span>
            ))}
          </div>
        </div>

        {/* Circular AI Monitoring Telemetry Circle Card */}
        <div className="lg:col-span-4 glass-panel p-6 rounded-3xl relative overflow-hidden group flex flex-col justify-between">
          <div className="scanning-line-cyan absolute inset-x-0 top-0"></div>
          
          <div className="space-y-4">
            <div className="flex gap-2.5 items-center">
              <Brain className="w-6 h-6 text-[#00f4fe] stroke-[2]" />
              <div>
                <h3 className="text-lg font-geist font-bold text-white">AI Monitoring</h3>
                <p className="text-[10px] text-[#00dce5] font-geist font-extrabold tracking-widest mt-0.5 uppercase flex items-center gap-1">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#00dce5] animate-ping"></span>
                  Node Engine Active v4.2
                </p>
              </div>
            </div>
          </div>

          {/* SVG Progress Circle Meter */}
          <div className="flex-grow flex flex-col justify-center items-center py-6">
            <div className="relative w-44 h-44 group-hover:scale-110 transition-transform duration-500">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 192 192">
                <circle 
                  cx="96" 
                  cy="96" 
                  r="80" 
                  fill="none" 
                  stroke="rgba(255,255,255,0.05)" 
                  strokeWidth="8"
                />
                <circle 
                  cx="96" 
                  cy="96" 
                  r="80" 
                  fill="none" 
                  stroke="#00f4fe" 
                  strokeWidth="8"
                  strokeDasharray="502"
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-1000 ease-out"
                />
              </svg>
              
              <div className="absolute inset-0 flex flex-col justify-center items-center text-center font-geist">
                <span className="text-3xl font-black text-white leading-none">
                  {opsRate}
                </span>
                <span className="text-[9px] font-bold text-on-surface-variant tracking-wider mt-1 uppercase">
                  OPS / MS
                </span>
              </div>
            </div>
          </div>

          {/* Multi-tier benchmarks metadata info */}
          <div className="space-y-3 pt-4">
            <div className="flex justify-between items-center bg-white/5 p-2.5 rounded-xl border border-white/5">
              <span className="text-xs font-semibold text-on-surface-variant">Anomalies Filtered</span>
              <span className="text-xs font-mono font-bold text-white">
                {(totalCount * 212).toLocaleString()}
              </span>
            </div>
            
            <div className="flex justify-between items-center bg-white/5 p-2.5 rounded-xl border border-white/5">
              <span className="text-xs font-semibold text-on-surface-variant">Neutralized Vectors</span>
              <span className="text-xs font-mono font-bold text-[#ffb4ab]">
                {fraudCount * 3}
              </span>
            </div>

            <button
              onClick={() => setView('admin')}
              className="w-full mt-4 py-3 bg-gradient-to-r from-[#0070FF] to-[#b56eff] rounded-xl text-white font-bold text-xs uppercase tracking-wider font-geist shadow-lg hover:shadow-[#0070FF]/30 active:scale-95 hover:scale-[1.02] transition-all cursor-pointer"
            >
              VIEW FULL AUDIT HUB
            </button>
          </div>
        </div>
      </div>

      {/* Recent Activity Table Container */}
      <section className="glass-panel rounded-2xl overflow-hidden mt-8">
        <div className="p-6 border-b border-white/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h3 className="text-lg font-geist font-bold text-white">Recent Activity Log</h3>
            <p className="text-xs text-on-surface-variant font-sans">
              Dynamic verification records and routing flags.
            </p>
          </div>
          
          {/* Internal search filter bar */}
          <div className="relative w-full sm:w-64 group">
            <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 transition-colors group-focus-within:text-[#00f4fe]" />
            <input
              type="text"
              placeholder="Search ID, merchant, vpa..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-surface-container-low border border-white/10 rounded-xl py-2 pl-9 pr-4 text-xs font-sans text-white focus:outline-none focus:border-[#00f4fe]/50 focus:ring-1 focus:ring-[#00f4fe]/20"
            />
          </div>
        </div>

        {/* Responsive Table overflow element */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-separate border-spacing-y-1 px-4 pb-4">
            <thead>
              <tr className="text-[10px] font-geist font-bold text-[#c2c6d8]/50 uppercase tracking-widest bg-surface-container-highest/20 rounded-lg">
                <th className="p-4 rounded-l-lg">Transaction ID</th>
                <th className="p-4">Endpoint Destination</th>
                <th className="p-4">Amount</th>
                <th className="p-4">AI Risk Score</th>
                <th className="p-4">Routing Status</th>
                <th className="p-4 rounded-r-lg">Timestamp</th>
              </tr>
            </thead>
            <tbody className="space-y-1.5 font-sans">
              {filteredTransactions.map((t) => (
                <tr
                  key={t.id}
                  onClick={() => {
                    onSelectTransaction(t.id);
                    setView('alerts');
                  }}
                  className="hover:bg-white/5 hover:scale-[1.01] hover:-translate-y-0.5 active:scale-100 transition-all duration-300 ease-in-out group cursor-pointer"
                >
                  <td className="p-4 font-mono font-semibold text-xs text-[#b0c6ff] group-hover:text-white transition-colors rounded-l-xl">
                    {t.id}
                  </td>
                  <td className="p-4 text-xs font-semibold text-white">
                    {t.receiverVpa}
                  </td>
                  <td className="p-4 text-xs font-bold font-mono text-white">
                    ₹{t.amount?.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </td>
                  <td className="p-4 w-44">
                    <div className="flex items-center gap-3">
                      <div className="w-24 h-1.5 bg-white/10 rounded-full overflow-hidden shrink-0">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${
                            t.riskScore > 75 
                              ? 'bg-[#ffb4ab]' 
                              : t.riskScore > 30 
                              ? 'bg-[#dcb8ff]' 
                              : 'bg-[#00f4fe]'
                          }`}
                          style={{ width: `${t.riskScore}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-mono font-bold text-on-surface-variant">
                        {t.riskScore}%
                      </span>
                    </div>
                  </td>
                  <td className="p-4">
                    {t.status === 'BLOCKED' ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ffb4ab]/10 text-[#ffb4ab] text-[10px] font-bold tracking-wider uppercase border border-[#ffb4ab]/20">
                        <span className="w-1.5 h-1.5 bg-[#ffb4ab] rounded-full animate-pulse" />
                        Blocked
                      </span>
                    ) : t.status === 'REVIEWING' ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#dcb8ff]/10 text-[#dcb8ff] text-[10px] font-bold tracking-wider uppercase border border-[#dcb8ff]/20">
                        <span className="w-1.5 h-1.5 bg-[#dcb8ff] rounded-full animate-bounce" />
                        Heuristic
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#00f4fe]/10 text-[#00f4fe] text-[10px] font-bold tracking-wider uppercase border border-[#00f4fe]/20">
                        <span className="w-1.5 h-1.5 bg-[#00f4fe] rounded-full" />
                        Secure
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-xs font-mono text-on-surface-variant rounded-r-xl">
                    {t.time}
                  </td>
                </tr>
              ))}
              {filteredTransactions.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-[#c2c6d8]/40 text-xs italic">
                    No transaction nodes align with your query "{searchQuery}"
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
