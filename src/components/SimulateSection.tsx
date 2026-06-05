/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Bolt, ShieldAlert, Cpu, Sparkles, MapPin, Smartphone, Laptop, ShieldCheck } from 'lucide-react';
import { UpiTransaction } from '../types';
import { apiRequest } from '../config/api';
import { speakFeedback } from '../config/voice';

interface SimulateSectionProps {
  onAddTransaction: (newTx: UpiTransaction) => void;
  onSelectTransaction: (id: string) => void;
  setView: (view: string) => void;
  accountStatus?: string;
  authToken?: string | null;
  setAccountStatus?: (status: string) => void;
}

export default function SimulateSection({
  onAddTransaction,
  onSelectTransaction,
  setView,
  accountStatus = 'Active',
  authToken,
  setAccountStatus
}: SimulateSectionProps) {
  // Form fields
  const [amount, setAmount] = useState('');
  const [senderVpa, setSenderVpa] = useState('agent.test@okaxis');
  const [receiverVpa, setReceiverVpa] = useState('merchant.beta@okaxis');
  const [location, setLocation] = useState('');
  const [deviceType, setDeviceType] = useState<'MOBILE' | 'DESKTOP'>('MOBILE');

  // Simulation run state
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanStageText, setScanStageText] = useState('Verifying VPA signatures...');
  const [scanComplete, setScanComplete] = useState(false);
  const [resultingRisk, setResultingRisk] = useState<'SECURE' | 'BLOCKED' | 'REVIEWING'>('SECURE');

  const isSubmittingRef = React.useRef(false);

  const handleDetectLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          // In a real app we would reverse geocode the lat/lon.
          // For now, we simulate a resolved location from the API.
          setLocation(`Detected (${position.coords.latitude.toFixed(2)}, ${position.coords.longitude.toFixed(2)})`);
        },
        () => {
          setLocation('Location Access Denied');
        }
      );
    } else {
      setLocation('Geolocation not supported');
    }
  };

  const handleSimulateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) return;
    if (isSubmittingRef.current) return;
    isSubmittingRef.current = true;

    setIsScanning(true);
    setScanProgress(0);
    setScanComplete(false);
    setScanStageText('Establishing secure sandbox handshake...');

    const simulatedAmount = Number(amount);

    try {
      const data = await apiRequest('/transactions/simulate', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify({
          sender: senderVpa,
          receiver: receiverVpa,
          amount: simulatedAmount,
          location: location || 'Unknown',
          device: deviceType,
          transaction_time: new Date().toISOString()
        })
      });
      
      const fraudStatus = data.fraud_analysis?.fraud_status;
      let generatedRisk: 'SECURE' | 'BLOCKED' | 'REVIEWING' = 'SECURE';
      if (data.blocked || fraudStatus === 'Fraudulent' || fraudStatus === 'Moderate Risk') {
        generatedRisk = 'BLOCKED';
      }
      
      setResultingRisk(generatedRisk);

      // Start the fake progress bar
      const stages = [
        { prg: 20, text: 'Verifying UPI VPA signatures & cryptographic handshakes...' },
        { prg: 45, text: 'Analyzing geographical latency & location signature delta...' },
        { prg: 75, text: 'Evaluating behavioral velocity against model heuristics...' },
        { prg: 90, text: 'Formulating neural risk index & packaging AI analytics...' },
        { prg: 100, text: 'AI Risk Formulation Completed!' }
      ];

      let currentStageIndex = 0;
      let currentProgress = 0;
      
      const interval = setInterval(() => {
        const step = Math.floor(Math.random() * 12) + 5;
        currentProgress = Math.min(100, currentProgress + step);
        
        setScanProgress(currentProgress);

        if (currentStageIndex < stages.length && currentProgress >= stages[currentStageIndex].prg) {
          setScanStageText(stages[currentStageIndex].text);
          currentStageIndex++;
        }

        if (currentProgress >= 100) {
          clearInterval(interval);
          setScanComplete(true);
          
          const randomizedId = `#UPI-SIM-${data.transaction_id || Math.floor(Math.random() * 89999 + 10000)}`;
          
          let riskFactors: string[] = [];
          let riskDescriptions: string[] = [];
          
          if (generatedRisk === 'BLOCKED' || (generatedRisk as any) === 'REVIEWING') {
            riskFactors = ['Fraud Analysis Triggered'];
            riskDescriptions = [data.fraud_analysis?.fraud_reason || 'Unknown suspicious behavior detected'];
          }

          const newTx: UpiTransaction = {
            id: randomizedId,
            amount: simulatedAmount,
            senderVpa: senderVpa,
            receiverVpa: receiverVpa,
            location: location || 'Unknown',
            deviceType,
            riskScore: data.fraud_analysis ? Math.floor(data.fraud_analysis.fraud_probability * 100) : (generatedRisk === 'BLOCKED' ? 98 : 12),
            status: generatedRisk,
            time: 'Just Now',
            date: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }),
            riskFactors,
            riskDescriptions,
            aiInsight: data.fraud_analysis?.fraud_reason || 'Standard transaction pattern recognized.'
          };

          onAddTransaction(newTx);

          if (generatedRisk === 'BLOCKED' || (generatedRisk as any) === 'REVIEWING') {
            speakFeedback("Suspicious transaction detected. Transaction blocked for security reasons.");
          } else {
            speakFeedback("Transaction successful.");
          }

          setTimeout(() => {
            setIsScanning(false);
            if (generatedRisk === 'BLOCKED' || (generatedRisk as any) === 'REVIEWING') {
              onSelectTransaction(newTx.id);
              setView('alerts');
            } else {
              setView('dashboard');
            }
            isSubmittingRef.current = false;
          }, 1800);
        }
      }, 300);

    } catch (error: any) {
      console.error(error);
      setIsScanning(false);
      const errMsg = error.message || 'SecurePay AI server temporarily unavailable.';
      setScanStageText(errMsg);
      speakFeedback("SecurePay AI server is temporarily unavailable.");
      isSubmittingRef.current = false;
    }
  };

  return (
    <div className="max-w-5xl mx-auto animate-fade-in pb-16">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
        
        {/* Left Side: Sandbox info & credentials */}
        <div className="md:col-span-5 flex flex-col gap-6">
          <div className="glass-panel p-6 rounded-3xl relative overflow-hidden group flex-grow flex flex-col justify-between">
            {isScanning && <div className="scanning-line absolute inset-x-0 top-0"></div>}
            
            <div className="space-y-4">
              <span className="text-[10px] font-geist font-bold text-[#63f7ff] uppercase tracking-[0.2em] flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#00dce5] animate-ping"></span>
                AI Labs Sandbox
              </span>
              <h1 className="text-3xl font-geist font-black text-white leading-tight">
                AI Lab Gate
              </h1>
              <p className="text-sm text-on-surface-variant font-sans leading-relaxed">
                Stress-test your UPI payment gateway by simulating various transaction parameters. Our neural AI engine evaluates routing risk in real-time.
              </p>
            </div>

            <div className="space-y-3 pt-6 mt-6 border-t border-white/5 font-geist">
              <div className="flex justify-between items-center p-3 bg-white/5 rounded-xl border border-white/5">
                <span className="text-[10px] font-extrabold text-on-surface-variant tracking-wider">SANDBOX V4.2</span>
                <ShieldCheck className="w-4 h-4 text-[#00f4fe]" />
              </div>
              <div className="flex justify-between items-center p-3 bg-white/5 rounded-xl border border-white/5">
                <span className="text-[10px] font-extrabold text-on-surface-variant tracking-wider">LATENCY BARRIER</span>
                <span className="text-xs font-mono font-bold text-[#00dce5]">&lt; 14ms</span>
              </div>
            </div>
          </div>

          <div className="glass-panel p-6 rounded-3xl flex items-center gap-4 border-l-4 border-[#dcb8ff] hover:scale-[1.02] transition-transform">
            <div className="p-3 bg-[#b56eff]/20 rounded-xl shrink-0 border border-[#b56eff]/20">
              <Sparkles className="w-5 h-5 text-[#dcb8ff]" />
            </div>
            <div>
              <h3 className="text-sm font-geist font-bold text-white">Safe Simulation Isolation</h3>
              <p className="text-xs text-on-surface-variant/80 font-sans tracking-wide">
                Transactions generated will be logged into the secure DB for your profile.
              </p>
            </div>
          </div>
        </div>

        {/* Right Side: Gateway Simulation Form */}
        <div className="md:col-span-7">
          <div className="glass-panel p-6 md:p-8 rounded-3xl relative overflow-hidden h-full flex flex-col justify-between">
            {isScanning && <div className="scanning-line-cyan absolute inset-x-0 top-0"></div>}
            
            <form onSubmit={handleSimulateSubmit} className={`space-y-6 flex-grow flex flex-col justify-between`}>
              <div className="space-y-6">
                
                {/* Simulated Amount container */}
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-geist font-bold text-[#b0c6ff] tracking-widest uppercase flex items-center gap-1.5">
                    <Bolt className="w-3.5 h-3.5" />
                    TRANSACTION AMOUNT (INR)
                  </span>
                  
                  <div className="relative flex items-center">
                    <span className="absolute left-0 text-3xl font-semibold text-[#0070FF]/50 select-none">
                      ₹
                    </span>
                    <input
                      type="number"
                      required
                      placeholder="0.00"
                      value={amount}
                      disabled={isScanning}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full pl-8 bg-transparent border-none text-4xl font-geist font-black text-white focus:outline-none focus:ring-0 placeholder:text-white/10"
                    />
                  </div>
                  <div className="h-[1px] w-full bg-gradient-to-r from-[#0070FF]/50 via-[#b56eff]/10 to-transparent"></div>
                  <span className="text-[10px] text-on-surface-variant/50 italic mt-1 font-sans">
                    Tip: Enter ₹50,000 or more to simulate a Threat Alert diagnostics case.
                  </span>
                </div>

                {/* Senders & Receivers VPA inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-geist font-bold text-on-surface-variant uppercase tracking-wider">
                      Sender VPA (UPI ID)
                    </label>
                    <input
                      type="text"
                      required
                      disabled={isScanning}
                      value={senderVpa}
                      onChange={(e) => setSenderVpa(e.target.value)}
                      className="bg-white/5 border border-white/10 focus:border-[#0070FF] rounded-xl p-3 text-xs font-mono text-white focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-geist font-bold text-on-surface-variant uppercase tracking-wider">
                      Receiver VPA (UPI ID)
                    </label>
                    <input
                      type="text"
                      required
                      disabled={isScanning}
                      value={receiverVpa}
                      onChange={(e) => setReceiverVpa(e.target.value)}
                      className="bg-white/5 border border-white/10 focus:border-[#0070FF] rounded-xl p-3 text-xs font-mono text-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* Geo Location selectors & Client hardware selectors */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-geist font-bold text-on-surface-variant uppercase tracking-wider flex items-center justify-between gap-1">
                      <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-[#ffb4ab]" /> Simulated Location</span>
                      <button type="button" onClick={handleDetectLocation} className="text-[#0070FF] hover:underline cursor-pointer">Auto-Detect</button>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Mumbai, India"
                      disabled={isScanning}
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="bg-[#1c1b1c] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#0070FF]"
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-geist font-bold text-on-surface-variant uppercase tracking-wider">
                      Client Hardware Class
                    </label>
                    <div className="flex gap-2 h-full">
                      <button
                        type="button"
                        disabled={isScanning}
                        onClick={() => setDeviceType('MOBILE')}
                        className={`flex-1 py-3 rounded-xl border flex items-center justify-center gap-1.5 text-[10px] font-geist font-bold tracking-wider uppercase transition-all duration-300 cursor-pointer ${
                          deviceType === 'MOBILE'
                            ? 'bg-[#0070FF]/20 border-[#0070FF]/50 text-white shadow-md'
                            : 'bg-white/5 border-white/10 text-[#c2c6d8]/60 hover:text-white'
                        }`}
                      >
                        <Smartphone className="w-3.5 h-3.5" />
                        Mobile
                      </button>
                      <button
                        type="button"
                        disabled={isScanning}
                        onClick={() => setDeviceType('DESKTOP')}
                        className={`flex-1 py-3 rounded-xl border flex items-center justify-center gap-1.5 text-[10px] font-geist font-bold tracking-wider uppercase transition-all duration-300 cursor-pointer ${
                          deviceType === 'DESKTOP'
                            ? 'bg-[#0070FF]/20 border-[#0070FF]/50 text-white shadow-md'
                            : 'bg-white/5 border-white/10 text-[#c2c6d8]/60 hover:text-white'
                        }`}
                      >
                        <Laptop className="w-3.5 h-3.5" />
                        Desktop
                      </button>
                    </div>
                  </div>
                </div>

              </div>

              {/* Progress visual scanning state indicator */}
              {isScanning && (
                <div className="space-y-2.5 pt-4 animate-fade-in">
                  <div className="flex justify-between items-center text-[10px] font-geist font-bold text-[#00f4fe]">
                    <span className="tracking-wide animate-pulse">{scanStageText}</span>
                    <span className="font-mono">{scanProgress}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-[#0070FF] to-[#00dce5] shadow-[0_0_10px_#0070FF] transition-all duration-300"
                      style={{ width: `${scanProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Active completing trigger toasts */}
              {scanComplete && (
                <div className={`p-4 rounded-xl text-center font-geist text-xs font-bold mt-4 animate-scale-up ${
                  resultingRisk === 'BLOCKED'
                    ? 'bg-[#93000a]/30 border border-[#ffb4ab]/30 text-[#ffb4ab]'
                    : resultingRisk === 'REVIEWING'
                    ? 'bg-[#b8860b]/30 border border-[#ffd700]/30 text-[#ffd700]'
                    : 'bg-[#003739]/30 border border-[#63f7ff]/30 text-[#00f4fe]'
                }`}>
                  {resultingRisk === 'BLOCKED'
                    ? '⚠️ Risk Assessment Complete: THREAT DETECTED. Executing routing isolation!'
                    : resultingRisk === 'REVIEWING'
                    ? '⚠️ Risk Assessment Complete: MODERATE RISK. Flagged for review.'
                    : '⚡ Risk Assessment Complete: SECURE. Appended back to ledger logs!'}
                </div>
              )}

              {/* Action dispatch button */}
              <button
                type="submit"
                disabled={isScanning || !amount}
                className={`shimmer-btn w-full mt-6 py-4 rounded-xl text-sm font-geist font-bold text-white shadow-xl hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  isScanning ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                <Bolt className="w-4 h-4 fill-white animate-pulse" />
                {isScanning ? 'AI Engine Scanning in Progress...' : 'Initialize AI Risk Scan'}
              </button>

            </form>
          </div>
        </div>

      </div>
    </div>
  );
}
