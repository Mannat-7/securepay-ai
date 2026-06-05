/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { initialTransactions } from './data';
import { UpiTransaction } from './types';
import { apiRequest } from './config/api';

// Subcomponents import
import Header from './components/Header';
import BottomNav from './components/BottomNav';
import OverviewSection from './components/OverviewSection';
import DashboardSection from './components/DashboardSection';
import SimulateSection from './components/SimulateSection';
import AlertsSection from './components/AlertsSection';
import HistorySection from './components/HistorySection';
import AdminSection from './components/AdminSection';
import AuthSection from './components/AuthSection';

export default function App() {
  const [currentView, setView] = useState<string>('auth');
  const [transactions, setTransactions] = useState<UpiTransaction[]>(initialTransactions);
  const [selectedTransactionId, setSelectedTransactionId] = useState<string>('#UPI-49201-84A');
  
  // Agent login credentials state
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [username, setUsername] = useState('');
  const [userRole, setUserRole] = useState('user');
  const [accountStatus, setAccountStatus] = useState('Active');
  const [authToken, setAuthToken] = useState<string | null>(null);

  // Multi-user/Live mock data metrics
  const [activeRate, setActiveRate] = useState(2492);

  // Fluctuates TPS (transactions per second) slightly to show active computing telemetry
  useEffect(() => {
    const rateInterval = setInterval(() => {
      setActiveRate((prev) => {
        const offset = Math.floor(Math.random() * 20) - 10;
        const next = prev + offset;
        return next < 2300 ? 2300 : next > 2700 ? 2700 : next;
      });
    }, 4000);
    return () => clearInterval(rateInterval);
  }, []);

  // Fetch real transactions when logged in
  useEffect(() => {
    if (isLoggedIn && authToken) {
      const fetchTransactions = async () => {
        try {
          const data = await apiRequest('/user/transactions', {
            headers: {
              'Authorization': `Bearer ${authToken}`
            }
          });
          const mappedData: UpiTransaction[] = data.map((t: any) => ({
            id: `#UPI-${t.id}`,
            amount: t.amount,
            senderVpa: t.sender,
            receiverVpa: t.receiver,
            location: t.location,
            deviceType: t.device,
            riskScore: Math.floor(t.fraud_score * 100),
            status: t.fraud_status === 'Safe' ? 'SECURE' : 'BLOCKED',
            time: new Date(t.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
            date: new Date(t.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }),
            riskFactors: t.fraud_status !== 'Safe' ? ['Anomaly Detected'] : [],
            riskDescriptions: t.fraud_status !== 'Safe' ? ['Backend flagged this transaction based on multiple heuristics.'] : [],
            aiInsight: t.fraud_status !== 'Safe' ? 'Pattern matches ATO or suspicious routing.' : 'Standard transaction pattern recognized.'
          }));
          setTransactions(mappedData.length > 0 ? mappedData : initialTransactions);
          if (mappedData.length > 0) {
            setSelectedTransactionId(mappedData[0].id);
          }
        } catch (error: any) {
          console.error("Failed to fetch backend transactions", error);
        }
      };
      fetchTransactions();
    }
  }, [isLoggedIn, authToken]);

  // Handle incoming simulated transactions
  const handleAddTransaction = (newTx: UpiTransaction) => {
    setTransactions((prev) => [newTx, ...prev]);
  };

  // Select transaction target node
  const handleSelectTransaction = (id: string) => {
    setSelectedTransactionId(id);
  };

  // Find target transaction object
  const selectedTransaction = transactions.find((t) => t.id === selectedTransactionId) || null;

  // Resolve threat blocks (e.g. when agent clicks Freeze or It was me)
  const handleResolveTransaction = (id: string, newStatus: 'SECURE' | 'BLOCKED') => {
    setTransactions((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: newStatus, riskScore: newStatus === 'SECURE' ? 4 : 98 } : t))
    );
  };

  // Auth portal actions
  const handleLoginSuccess = (email: string, name: string, role: string, token: string, status: string) => {
    setIsLoggedIn(true);
    setUserEmail(email);
    setUsername(name);
    setUserRole(role);
    setAuthToken(token);
    setAccountStatus(status);
    setView('dashboard');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserEmail('');
    setUsername('');
    setUserRole('user');
    setAuthToken(null);
    setAccountStatus('Active');
    setView('auth');
  };

  const blockedCount = transactions.filter((t) => t.status === 'BLOCKED').length;

  return (
    <div className="bg-background text-[#e5e2e3] select-none selection:bg-[#568dff]/30 min-h-screen flex flex-col justify-between">
      {/* Dynamic ambient vector glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#0070FF]/5 blur-[120px] pointer-events-none rounded-full" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#b56eff]/5 blur-[120px] pointer-events-none rounded-full" />
      
      {/* Primary AppBar wrapper */}
      <Header
        currentView={currentView}
        setView={setView}
        isLoggedIn={isLoggedIn}
        username={username}
        onLogout={handleLogout}
        onLoginClick={() => setView('auth')}
      />

      {/* Main observation canvas slots */}
      <main className="flex-grow pt-24 pb-28 md:pb-16 px-6 md:px-12 w-full max-w-[1440px] mx-auto z-10">
        {!isLoggedIn ? (
          <AuthSection
            onLoginSuccess={handleLoginSuccess}
            isLoggedIn={isLoggedIn}
            onLogout={handleLogout}
          />
        ) : (
          <>
            {currentView === 'overview' && (
              <OverviewSection 
                onGetStarted={() => setView('simulate')} 
                onLearnMore={() => setView('dashboard')} 
              />
            )}

            {currentView === 'dashboard' && (
              <DashboardSection
                transactions={transactions}
                onSelectTransaction={handleSelectTransaction}
                setView={setView}
                activeRate={activeRate}
              />
            )}

            {currentView === 'simulate' && (
              <SimulateSection
                onAddTransaction={handleAddTransaction}
                onSelectTransaction={handleSelectTransaction}
                setView={setView}
                accountStatus={accountStatus}
                authToken={authToken}
                setAccountStatus={setAccountStatus}
              />
            )}

            {currentView === 'alerts' && (
              <AlertsSection
                selectedTransaction={selectedTransaction}
                onResolveTransaction={handleResolveTransaction}
                setView={setView}
                accountStatus={accountStatus}
              />
            )}

            {currentView === 'history' && (
              <HistorySection
                transactions={transactions}
                onSelectTransaction={handleSelectTransaction}
                setView={setView}
              />
            )}

            {currentView === 'admin' && userRole === 'admin' && <AdminSection authToken={authToken} />}
            {currentView === 'admin' && userRole !== 'admin' && (
              <div className="flex items-center justify-center h-full text-red-500 font-bold text-xl">
                Unauthorized. Admin access required.
              </div>
            )}
            
            {currentView === 'auth' && (
              <AuthSection
                onLoginSuccess={handleLoginSuccess}
                isLoggedIn={isLoggedIn}
                onLogout={handleLogout}
              />
            )}
          </>
        )}
      </main>

      {/* Mobile AppBar bottom tracker */}
      <BottomNav 
        currentView={currentView} 
        setView={setView} 
        blockedCount={blockedCount} 
      />
    </div>
  );
}
