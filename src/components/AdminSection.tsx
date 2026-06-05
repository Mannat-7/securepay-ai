/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Sparkles, RefreshCw, ZoomIn, Eye, Activity, MapPin, ListFilter, Network, AlertOctagon, Cpu } from 'lucide-react';
import { initialActivityLogs, initialLeaderboardItems } from '../data';
import { apiRequest } from '../config/api';

interface AdminSectionProps {
  authToken?: string | null;
}

export default function AdminSection({ authToken }: AdminSectionProps) {
  const [activeTab, setActiveTab] = useState<'activity' | 'heatmap'>('activity');
  const [forecastTriggered, setForecastTriggered] = useState(false);
  const [leaderboardItems, setLeaderboardItems] = useState(initialLeaderboardItems);
  const [activityLogs, setActivityLogs] = useState(initialActivityLogs);

  // Real backend metrics
  const [totalNodes, setTotalNodes] = useState('1,242');
  const [avgRisk, setAvgRisk] = useState('0.14');
  const [threatCount, setThreatCount] = useState('42.8k');

  useEffect(() => {
    if (authToken) {
      const fetchAdminData = async () => {
        try {
          // Fetch Dashboard Stats
          const data = await apiRequest('/admin/dashboard', {
            headers: { 'Authorization': `Bearer ${authToken}` }
          });
          setTotalNodes(data.total_users.toString());
          setThreatCount(data.fraud_attempts.toString());
          // Fake avg risk for visual effect if we want, or calculate from somewhere
          setAvgRisk(((data.high_risk_transactions * 0.5 + data.fraud_attempts * 0.9) / (data.total_transactions || 1)).toFixed(2));

          // Fetch Fraud Logs
          const logsData = await apiRequest('/admin/fraud-logs', {
            headers: { 'Authorization': `Bearer ${authToken}` }
          });
          if (logsData.length > 0) {
            const mappedLogs = logsData.map((log: any) => ({
              id: `log-${log.log_id}`,
              type: 'CRITICAL_FRAUD' as const,
              title: 'THREAT ISOLATED',
              timestamp: new Date(log.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
              message: log.reason,
              color: 'text-[#ffb4ab]'
            }));
            setActivityLogs(mappedLogs);

            // Map to leaderboard loosely
            const mappedLeaderboard = logsData.slice(0, 5).map((log: any, idx: number) => ({
              id: log.log_id,
              type: 'alert' as const,
              label: `Node-Tx-${log.transaction_id}`,
              sublabel: log.reason.split(',')[0],
              riskScore: 80 + Math.floor(Math.random() * 19)
            }));
            setLeaderboardItems(mappedLeaderboard);
          }
        } catch (error: any) {
          console.error("Admin fetch failed", error);
        }
      };
      fetchAdminData();
    }
  }, [authToken]);

  // Simulated forecasting coefficients
  const [heights, setHeights] = useState({
    jan: 30,
    feb: 50,
    mar: 85,
    apr: 40,
    may: 65,
  });

  const handleGenerateForecast = () => {
    setForecastTriggered(true);
    setHeights({
      jan: Math.floor(Math.random() * 40) + 15,
      feb: Math.floor(Math.random() * 45) + 30,
      mar: Math.floor(Math.random() * 30) + 65,
      apr: Math.floor(Math.random() * 50) + 20,
      may: Math.floor(Math.random() * 40) + 45,
    });
    
    // Simulate updating logs
    const newLog = {
      id: `log-${Date.now()}`,
      type: 'SYSTEM' as const,
      title: 'FORECAST DEPLOYED',
      timestamp: 'JUST NOW',
      message: `Heuristic projections simulated. Risk vectors modeled up to ${new Date().toLocaleDateString(undefined, {month: 'long'})}.`,
      color: 'text-[#00dce5]',
    };
    
    setActivityLogs(prev => [newLog, ...prev]);

    setTimeout(() => {
      setForecastTriggered(false);
    }, 2000);
  };

  const handleRefreshLeaderboard = () => {
    setLeaderboardItems(prev => prev.map(item => ({
      ...item,
      riskScore: Math.min(100, Math.max(20, Number((item.riskScore + (Math.random() * 6 - 3)).toFixed(1)))),
    })));
  };

  return (
    <div className="max-w-[1440px] mx-auto animate-fade-in pb-16">
      
      {/* Grid containing Global Map and Monthly evolution charts split */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch mb-8">
        
        {/* Global Threat Map Coordinate panel banner */}
        <div className="md:col-span-8 glass-panel rounded-3xl overflow-hidden relative min-h-[420px] flex flex-col justify-between">
          <div className="absolute inset-0 z-0">
            <img 
              alt="Global Threat Map Coordinates" 
              className="w-full h-full object-cover grayscale opacity-45 select-none"
              referrerPolicy="no-referrer"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuBnD5EMynEiJc0Bn_a-IA6Vs6p68h-fg068qNTZAhHk-X6YwXMamXUCtp-1ABSSia7MdgrSEdAgMVtnN0gDOXlu81vr33BLBQk8pZBp0gGckgOKxcTYI22IxO29g7izqtVXBhjlhdI6jFbZ8HvksZnZDClLTa3LlXZABFBtovXU0iSKypnIvdQc01VSGIa3UMswW2axr8mwlyq0N93KhOapoE_8_8WF1f3bz6DFqBFd2SGyaqTLGO3GujcOH29Q8LYtxJA5SEqNjyJU"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-transparent"></div>
          </div>

          <div className="scanning-line absolute inset-x-0 top-0 z-10"></div>

          <div className="relative z-10 p-6 flex flex-col justify-between h-full gap-8">
            <div className="flex justify-between items-start gap-4">
              <div>
                <span className="inline-flex items-center gap-2 bg-[#ffb4ab]/15 text-[#ffb4ab] border border-[#ffb4ab]/30 px-3 py-1 rounded-full text-[10px] font-geist font-extrabold tracking-widest mb-3" title="Tracks live fraudulent transaction attempts detected by AI.">
                  <span className="w-1.5 h-1.5 bg-[#ffb4ab] rounded-full animate-ping"></span>
                  THREAT MONITOR
                </span>
                <h2 className="text-2xl md:text-3.5xl font-geist font-bold text-white tracking-tight leading-none mb-1" title="Measures frequency and speed of suspicious transactions occurring system-wide.">
                  Global Velocity Meter
                </h2>
                <p className="text-xs text-on-surface-variant font-sans">
                  Real-time routing velocity signatures and anomalies vector points mapping.
                </p>
              </div>

              <div className="flex gap-2 shrink-0">
                <button 
                  onClick={handleRefreshLeaderboard}
                  className="glass-panel p-2.5 rounded-lg text-white hover:bg-white/10 transition-colors cursor-pointer"
                  title="Force telemetry refresh"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Bottom mini metric blocks grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-auto">
              <div className="glass-panel p-4 rounded-xl border-white/5 bg-black/10 backdrop-blur-md" title="Number of active devices/accounts currently interacting with payment network.">
                <p className="text-[9px] font-geist font-bold text-on-surface-variant uppercase tracking-wider mb-1">Active Nodes</p>
                <p className="text-xl font-geist font-bold font-mono text-white">{totalNodes}</p>
              </div>
              <div className="glass-panel p-4 rounded-xl border-white/5 bg-black/10 backdrop-blur-md" title="Average fraud risk score across currently active accounts.">
                <p className="text-[9px] font-geist font-bold text-on-surface-variant uppercase tracking-wider mb-1">Average Node Risk</p>
                <p className="text-xl font-geist font-bold font-mono text-[#00dce5]">{avgRisk}</p>
              </div>
              <div className="glass-panel p-4 rounded-xl border-white/5 bg-black/10 backdrop-blur-md" title="Tracks live fraudulent transaction attempts detected by AI.">
                <p className="text-[9px] font-geist font-bold text-on-surface-variant uppercase tracking-wider mb-1">Threat Monitor count</p>
                <p className="text-xl font-geist font-bold font-mono text-[#dcb8ff]">{threatCount}</p>
              </div>
              <div className="glass-panel p-4 rounded-xl border-white/5 bg-black/10 backdrop-blur-md">
                <p className="text-[9px] font-geist font-bold text-on-surface-variant uppercase tracking-wider mb-1">AI Confidence</p>
                <p className="text-xl font-geist font-bold font-mono text-[#b0c6ff]">99.2%</p>
              </div>
            </div>
          </div>
        </div>

        {/* 3D simulated Monthly evolution Bar chart card */}
        <div className="md:col-span-4 glass-panel rounded-3xl p-6 flex flex-col justify-between border-white/10">
          <div>
            <p className="text-[10px] font-geist font-bold text-on-surface-variant uppercase tracking-widest mb-1">Risk Indexes</p>
            <h3 className="text-lg font-geist font-bold text-white mb-6">Monthly Evolution</h3>
          </div>

          <div className="flex items-end justify-between h-44 px-2 gap-3 pb-2 font-geist">
            {/* JAN */}
            <div className="w-full flex flex-col items-center gap-2">
              <div className="w-full bg-[#353436]/50 rounded-t-lg relative group h-24">
                <div 
                  className="absolute inset-x-0 bottom-0 bg-[#b0c6ff]/40 rounded-t-lg transition-all duration-700 ease-out group-hover:bg-[#b0c6ff]/60" 
                  style={{ height: `${heights.jan}%` }}
                ></div>
              </div>
              <span className="text-[10px] font-geist font-bold text-on-surface-variant/70">JAN</span>
            </div>
            
            {/* FEB */}
            <div className="w-full flex flex-col items-center gap-2">
              <div className="w-full bg-[#353436]/50 rounded-t-lg relative group h-24">
                <div 
                  className="absolute inset-x-0 bottom-0 bg-[#b0c6ff]/40 rounded-t-lg transition-all duration-700 ease-out group-hover:bg-[#b0c6ff]/60" 
                  style={{ height: `${heights.feb}%` }}
                ></div>
              </div>
              <span className="text-[10px] font-geist font-bold text-on-surface-variant/70">FEB</span>
            </div>

            {/* MAR */}
            <div className="w-full flex flex-col items-center gap-2">
              <div className="w-full bg-[#353436]/50 rounded-t-lg relative group h-24">
                <div 
                  className="absolute inset-x-0 bottom-0 bg-[#b0c6ff]/60 rounded-t-lg transition-all duration-700 ease-out group-hover:bg-[#b0c6ff]/80 shadow-[0_0_15px_rgba(176,198,255,0.4)]" 
                  style={{ height: `${heights.mar}%` }}
                ></div>
              </div>
              <span className="text-[10px] font-geist font-bold text-white">MAR</span>
            </div>

            {/* APR */}
            <div className="w-full flex flex-col items-center gap-2">
              <div className="w-full bg-[#353436]/50 rounded-t-lg relative group h-24">
                <div 
                  className="absolute inset-x-0 bottom-0 bg-[#b0c6ff]/40 rounded-t-lg transition-all duration-700 ease-out group-hover:bg-[#b0c6ff]/60" 
                  style={{ height: `${heights.apr}%` }}
                ></div>
              </div>
              <span className="text-[10px] font-geist font-bold text-on-surface-variant/70">APR</span>
            </div>

            {/* MAY */}
            <div className="w-full flex flex-col items-center gap-2">
              <div className="w-full bg-[#353436]/50 rounded-t-lg relative group h-24">
                <div 
                  className="absolute inset-x-0 bottom-0 bg-[#b0c6ff]/40 rounded-t-lg transition-all duration-700 ease-out group-hover:bg-[#b0c6ff]/60" 
                  style={{ height: `${heights.may}%` }}
                ></div>
              </div>
              <span className="text-[10px] font-geist font-bold text-on-surface-variant/70">MAY</span>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-white/5">
            <button 
              onClick={handleGenerateForecast}
              disabled={forecastTriggered}
              className={`w-full py-3 bg-[#0070FF] text-white rounded-xl font-geist font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 active:scale-95 hover:scale-[1.02] transition-all cursor-pointer ${
                forecastTriggered ? 'opacity-50' : ''
              }`}
            >
              <Sparkles className="w-4 h-4 animate-spin-slow" />
              {forecastTriggered ? 'Modeling Forecast Indices...' : 'Generate AI Forecast'}
            </button>
          </div>
        </div>

      </div>

      {/* Leaderboard and Live Feed layouts */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
        
        {/* Risk Leaderboard Column */}
        <div className="md:col-span-5 glass-panel rounded-3xl p-6 flex flex-col justify-between border-white/5">
          <div className="space-y-6">
            <div className="flex justify-between items-center mb-1" title="Top high-risk accounts/users based on fraud probability.">
              <h3 className="text-base font-geist font-bold text-white">Risk Leaderboard</h3>
              <span className="text-[9px] font-geist font-bold text-[#63f7ff] tracking-widest animate-pulse leading-none">
                LIVE REFRESH
              </span>
            </div>

            <div className="space-y-4">
              {leaderboardItems.map((item) => (
                <div 
                  key={item.id}
                  className="p-4 bg-white/5 rounded-2xl border border-white/5 flex items-center gap-4 hover:border-white/10 transition-colors duration-300"
                >
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xs shrink-0 ${
                    item.riskScore > 75 
                      ? 'bg-[#93000a]/20 text-[#ffb4ab] border border-[#ffb4ab]/10' 
                      : 'bg-[#00f4fe]/10 text-[#00dce5] border border-[#63f7ff]/10'
                  }`}>
                    {item.type === 'node' ? (
                      <Network className="w-5 h-5" />
                    ) : item.type === 'device' ? (
                      <Cpu className="w-5 h-5" />
                    ) : (
                      <AlertOctagon className="w-5 h-5 animate-pulse" />
                    )}
                  </div>

                  <div className="flex-grow font-geist">
                    <p className="text-xs font-bold text-white uppercase tracking-wider">{item.label}</p>
                    <p className="text-[10px] text-on-surface-variant font-sans mt-0.5">{item.sublabel}</p>
                  </div>

                  <div className="text-right font-geist">
                    <p className={`text-lg font-bold font-mono ${
                      item.riskScore > 75 ? 'text-[#ffb4ab]' : 'text-[#00dce5]'
                    }`}>
                      {item.riskScore}
                    </p>
                    <p className="text-[9px] text-on-surface-variant/40 tracking-wider">SCORE</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button 
            onClick={handleRefreshLeaderboard}
            className="w-full mt-6 py-2.5 hover:bg-white/5 text-[#0070FF] font-geist font-bold text-[10px] tracking-wider uppercase rounded-xl transition-all cursor-pointer"
          >
            Force Telemetry Audit Recalculate
          </button>
        </div>

        {/* Live Threat Feed / Incident Heatmap Column */}
        <div className="md:col-span-7 glass-panel rounded-3xl flex flex-col border-white/5 overflow-hidden">
          <div className="flex border-b border-white/10 bg-black/10 font-geist">
            <button 
              onClick={() => setActiveTab('activity')}
              className={`flex-1 py-4 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                activeTab === 'activity'
                  ? 'border-b-2 border-[#0070FF] text-[#0070FF] bg-[#0070FF]/5'
                  : 'text-on-surface-variant hover:text-white'
              }`}
            >
              Live Monitor logs
            </button>
            <button 
              onClick={() => setActiveTab('heatmap')}
              className={`flex-grow py-4 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                activeTab === 'heatmap'
                  ? 'border-b-2 border-[#0070FF] text-[#0070FF] bg-[#0070FF]/5'
                  : 'text-on-surface-variant hover:text-white'
              }`}
            >
              Interactive Hotspot Map
            </button>
          </div>

          {activeTab === 'activity' ? (
            <div className="p-6 space-y-4 overflow-y-auto max-h-[380px]">
              {activityLogs.map((log) => (
                <div 
                  key={log.id} 
                  className="flex gap-4 items-start relative pb-4 border-l border-white/10 pl-5 ml-2 last:pb-0 last:border-none"
                >
                  <div className={`absolute -left-[5px] top-1.5 w-2 h-2 rounded-full pulse-dot ${
                    log.type === 'CRITICAL_FRAUD' 
                      ? 'bg-[#ffb4ab] shadow-[0_0_8px_#ffb4ab]' 
                      : log.type === 'VERIFICATION'
                      ? 'bg-[#00f4fe] shadow-[0_0_8px_#63f7ff]'
                      : 'bg-[#b0c6ff]'
                  }`}></div>
                  
                  <div className="flex-grow glass-panel p-4 rounded-xl border-white/5 hover:border-white/10 duration-200">
                    <div className="flex justify-between items-center mb-1 text-[10px] font-geist font-black">
                      <span className={
                        log.type === 'CRITICAL_FRAUD' 
                          ? 'text-[#ffb4ab]' 
                          : log.type === 'VERIFICATION' 
                          ? 'text-[#00dce5]' 
                          : 'text-[#b0c6ff]'
                      }>
                        {log.title}
                      </span>
                      <span className="text-[#c2c6d8]/40">{log.timestamp}</span>
                    </div>
                    <p className="text-xs text-[#e5e2e3]/95 leading-relaxed font-sans mt-0.5">
                      {log.message}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-6 flex-grow flex flex-col justify-center items-center text-center space-y-4 min-h-[300px]">
              <div className="w-16 h-16 rounded-full bg-[#00f4fe]/10 flex items-center justify-center border border-[#63f7ff]/20 animate-pulse">
                <MapPin className="w-8 h-8 text-[#00f4fe]" />
              </div>
              <div className="space-y-1 font-geist">
                <h4 className="text-sm font-bold text-white uppercase tracking-wider">Spatial Risk Zones</h4>
                <p className="text-xs text-on-surface-variant max-w-sm font-sans leading-relaxed">
                  Geographic fraud density peaks: Bangalore Central (High velocity), Kolkata Suburban (Account credentials spill).
                </p>
              </div>
              <div className="flex gap-2 pt-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-950/40 text-[#ffb4ab] text-[9px] font-bold tracking-wider uppercase border border-red-900/30">
                  <span className="w-1 h-1 bg-[#ffb4ab] rounded-full animate-ping" />
                  Kolkata Zone
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-950/40 text-[#63f7ff] text-[9px] font-bold tracking-wider uppercase border border-cyan-900/30">
                  <span className="w-1 h-1 bg-[#63f7ff] rounded-full animate-ping" />
                  Bangalore Region
                </span>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
