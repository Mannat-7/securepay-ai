/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { AlertTriangle, ShieldCheck, User, CreditCard, ShieldX, CheckSquare, Brain, ArrowLeft } from 'lucide-react';
import { UpiTransaction } from '../types';

interface AlertsSectionProps {
  selectedTransaction: UpiTransaction | null;
  onResolveTransaction: (id: string, newStatus: 'SECURE' | 'BLOCKED') => void;
  setView: (view: string) => void;
  accountStatus?: string;
}

export default function AlertsSection({
  selectedTransaction,
  onResolveTransaction,
  setView,
  accountStatus = 'Active'
}: AlertsSectionProps) {
  const [actionDoneMsg, setActionDoneMsg] = useState<string | null>(null);

  // Fallback transaction if null (matches Rajesh Kumar's alert precisely from mockup)
  const tx = selectedTransaction || {
    id: '#UPI-49201-84A',
    amount: 48250.00,
    senderVpa: 'rajesh.k@okaxis',
    receiverVpa: 'unknown_user_33',
    location: 'Kolkata, India',
    deviceType: 'MOBILE' as const,
    riskScore: 87,
    status: 'BLOCKED' as const,
    time: '2m ago',
    date: 'Oct 24, 2023',
    riskFactors: ['Unknown Device', 'Unusual Location', 'Suspicious Velocity'],
    riskDescriptions: [
      'Transaction initiated from a brand new iPhone 15 Pro not associated with the user profile.',
      'Access point detected in Kolkata. User\'s primary location is Bangalore.',
      'Fourth high-value transaction attempt within 15 minutes.'
    ],
    aiInsight: 'Pattern resembles typical Account Takeover (ATO) tactics observed in recent regional clusters.'
  };

  const handleAction = (status: 'SECURE' | 'BLOCKED', phrase: string) => {
    onResolveTransaction(tx.id, status);
    setActionDoneMsg(phrase);
    setTimeout(() => {
      setActionDoneMsg(null);
      setView('dashboard');
    }, 2500);
  };

  const scoreDivide = (tx.riskScore / 10).toFixed(1);
  const rotationDeg = Math.min(180, Math.max(0, (tx.riskScore / 100) * 180));

  return (
    <div className="max-w-6xl mx-auto animate-fade-in pb-16">
      
      {/* Top back navigation button */}
      <div className="mb-6 flex items-center justify-between">
        <button
          onClick={() => setView('dashboard')}
          className="flex items-center gap-1.5 text-xs font-semibold font-geist text-[#c2c6d8] hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Live Monitor
        </button>
        
        <span className="text-[10px] font-geist font-black font-mono px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[#00dce5] uppercase leading-none tracking-widest animate-pulse">
          Alert Active: {tx.id}
        </span>
      </div>

      {actionDoneMsg ? (
        <div className="glass-panel text-center p-12 rounded-3xl border-[#00f4fe]/30 shadow-[#00f4fe]/10 shadow-lg space-y-4">
          <ShieldCheck className="w-16 h-16 text-[#00dce5] mx-auto animate-bounce" />
          <h2 className="text-xl font-geist font-bold text-white mb-2">Security Ledger Updated</h2>
          <p className="text-sm text-on-surface-variant font-sans max-w-md mx-auto">
            {actionDoneMsg}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Left Side: Risk gauge telemetry metrics */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            <div className="bg-[#131314]/70 backdrop-blur-2xl border border-white/10 rounded-3xl p-8 relative overflow-hidden group risk-glow atmospheric-red">
              
              <div className="scanning-line absolute inset-x-0 top-0"></div>
              
              <div className="flex flex-col items-center justify-center text-center">
                <span className="font-geist font-bold text-xs text-[#ffb4ab] mb-1 tracking-[0.2em] animate-pulse">
                  SYSTEM ALERT
                </span>
                
                <h1 className="text-4xl md:text-5xl font-geist font-black text-[#ffb4ab] mb-6 drop-shadow-[0_0_15px_rgba(255,180,171,0.5)] tracking-wide">
                  {tx.riskScore >= 75 ? 'HIGH ALERT' : tx.riskScore >= 35 ? 'SUSPICIOUS' : 'LOW RISK'}
                </h1>

                {/* Semicircular Gauge dynamically representation */}
                <div className="relative w-64 h-32 md:w-80 md:h-40 mb-6 overflow-hidden flex justify-center">
                  {/* Base Circle track */}
                  <div className="absolute top-0 left-0 w-full h-[200%] border-[20px] border-[#353436] rounded-full"></div>
                  
                  {/* Progress colored track */}
                  <div 
                    className={`absolute top-0 left-0 w-full h-[200%] border-[20px] rounded-full gauge-mask transition-transform duration-1000 ease-out ${
                      tx.riskScore >= 75 ? 'border-[#ffb4ab]' : 'border-[#dcb8ff]'
                    }`}
                    style={{
                      transform: `rotate(${rotationDeg}deg)`
                    }}
                  ></div>
                  
                  {/* Inside Center elements */}
                  <div className="absolute inset-0 flex flex-col items-center justify-end pb-1 font-geist">
                    <span className="text-4xl md:text-5xl font-black text-white leading-none">
                      {tx.riskScore}%
                    </span>
                    <span className="text-[10px] font-extrabold text-[#c2c6d8] tracking-widest mt-1 uppercase">
                      FRAUD PROBABILITY
                    </span>
                  </div>
                </div>

                {/* Counter indicator pill */}
                <div className="flex items-center gap-1.5 bg-[#93000a]/20 px-4 py-2 rounded-full border border-[#ffb4ab]/25">
                  <AlertTriangle className="w-4 h-4 text-[#ffb4ab]" />
                  <span className="font-geist font-bold text-[11px] text-[#ffb4ab] font-mono leading-none">
                    Security Score Index: {scoreDivide}/10
                  </span>
                </div>
              </div>
            </div>

            {/* Bento Info Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              
              {/* Identity Entity */}
              <div className="bg-[#201f20]/70 backdrop-blur-xl border border-white/10 p-5 rounded-2xl">
                <h3 className="text-[10px] font-geist font-bold text-on-surface-variant mb-4 flex items-center gap-2">
                  <User className="w-3.5 h-3.5 text-[#b0c6ff]" />
                  ENTITY IDENTITY
                </h3>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#568dff]/10 flex items-center justify-center border border-[#568dff]/20">
                    <User className="w-6 h-6 text-[#b0c6ff]" />
                  </div>
                  <div className="font-geist">
                    <p className="text-base font-bold text-white">
                      {tx.senderVpa.split('@')[0].toUpperCase()}
                    </p>
                    <p className="text-[10px] text-on-surface-variant font-mono tracking-wider mt-0.5 uppercase">
                      UPI ID: {tx.senderVpa}
                    </p>
                  </div>
                </div>
              </div>

              {/* Transaction amount value */}
              <div className="bg-[#201f20]/70 backdrop-blur-xl border border-white/10 p-5 rounded-2xl">
                <h3 className="text-[10px] font-geist font-bold text-on-surface-variant mb-4 flex items-center gap-2">
                  <CreditCard className="w-3.5 h-3.5 text-[#00f4fe]" />
                  TRANSACTION VALUE
                </h3>
                <div className="font-geist">
                  <p className="text-2xl font-black text-[#568dff] leading-none mb-1.5">
                    ₹{tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </p>
                  <p className="text-[10px] font-extrabold text-on-surface-variant tracking-wider uppercase leading-none">
                    STATUS: {tx.status === 'BLOCKED' ? 'TRANSACTION BLOCKED' : 'PENDING SECURITY CLEARANCE'}
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* Right Side: Analysis listing & execution actions */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="bg-[#2a2a2b]/70 backdrop-blur-xl border border-white/10 rounded-3xl p-6">
              <h2 className="text-lg font-geist font-bold text-white mb-4">
                Transaction Blocked for Security Reasons
              </h2>
              <p className="text-sm text-on-surface-variant mb-6 font-sans">
                This transaction was automatically blocked because our AI fraud detection system identified suspicious activity. A security alert has been sent to your registered email.
              </p>
              
              <div className="space-y-3 mb-6 bg-white/5 p-4 rounded-2xl border border-white/5">
                <div className="flex justify-between text-xs">
                  <span className="text-on-surface-variant">Amount:</span>
                  <span className="text-white font-bold font-mono">₹{tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-on-surface-variant">Receiver VPA:</span>
                  <span className="text-white font-bold font-mono">{tx.receiverVpa}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-on-surface-variant">Timestamp:</span>
                  <span className="text-white font-bold">{tx.time} - {tx.date}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-on-surface-variant">Location:</span>
                  <span className="text-white font-bold">{tx.location}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-on-surface-variant">Device:</span>
                  <span className="text-white font-bold">{tx.deviceType}</span>
                </div>
              </div>

              <h3 className="text-sm font-geist font-bold text-white mb-4">
                AI Risk Analysis Flags
              </h3>
              
              <ul className="space-y-4">
                {tx.riskFactors && tx.riskFactors.length > 0 ? (
                  tx.riskFactors.map((factor, idx) => (
                    <li 
                      key={idx}
                      className="flex items-start gap-4 p-4 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 transition-colors duration-300"
                    >
                      <span className="mt-1.5 w-2 h-2 rounded-full bg-[#ffb4ab] shrink-0 pulse-dot shadow-[0_0_8px_#ffb4ab]"></span>
                      <div>
                        <p className="font-bold text-xs text-white uppercase tracking-wider font-geist">{factor}</p>
                        <p className="text-[11px] text-on-surface-variant/90 leading-relaxed font-sans mt-0.5">
                          {tx.riskDescriptions?.[idx] || 'Atypical behavioral metric profile matching high risk standard nodes.'}
                        </p>
                      </div>
                    </li>
                  ))
                ) : (
                  <li className="flex items-start gap-4 p-4 bg-white/5 rounded-2xl border border-white/5">
                    <span className="mt-1.5 w-2 h-2 rounded-full bg-[#00f4fe] shrink-0"></span>
                    <div>
                      <p className="font-semibold text-xs text-white">No active anomalies flagged</p>
                      <p className="text-[11px] text-on-surface-variant mt-0.5">
                        Continuous monitoring indicates clean telemetry coordinates. Safe for instant routing.
                      </p>
                    </div>
                  </li>
                )}
              </ul>

              {/* Action buttons matching exact mock details */}
              <div className="mt-8 flex flex-col gap-3">
                <button
                  onClick={() => setView('dashboard')}
                  className="w-full bg-[#0070FF] text-white h-14 rounded-2xl font-bold font-geist text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 hover:bg-[#005bb5] active:scale-95 transition-all shadow-lg shadow-[#0070FF]/40 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Understood
                </button>
              </div>
            </div>

            {/* AI Insights bottom card */}
            <div className="bg-gradient-to-br from-[#568dff]/15 to-[#b56eff]/15 backdrop-blur-xl border border-white/10 rounded-3xl p-5 relative overflow-hidden group">
              <div className="absolute -right-4 -bottom-4 opacity-[0.03] pointer-events-none">
                <Brain className="w-36 h-36 text-white group-hover:scale-110 transition-transform duration-700" />
              </div>
              <h3 className="text-[10px] font-geist font-bold text-[#b0c6ff] tracking-[0.25em] uppercase mb-2">
                Neural AI Insight Quote
              </h3>
              <p className="text-xs text-on-surface-variant font-medium italic leading-relaxed">
                "{tx.aiInsight || 'Pattern matches highly reliable secure customer telemetry signatures.'}"
              </p>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
