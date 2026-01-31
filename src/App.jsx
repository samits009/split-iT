import { useState, useCallback, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import Groups from './components/Groups';
import ReceiptScanner from './components/ReceiptScanner';
import SettleUp from './components/SettleUp';
import SOSLending from './components/SOSLending';
import TrustScore, { TrustScoreCard } from './components/TrustScore';
import AuthPage from './components/AuthPage';
import { mockExpenses, mockGroups, mockLoans, mockTrustHistory, mockFriends, mockUsers } from './utils/mockData';
import { calculateNewScore, createScoreEvent } from './services/trustScoreService';
import { getCurrentUser, logoutUser } from './services/authService';
import './index.css';

function App() {
  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentAuthUser, setCurrentAuthUser] = useState(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  const [activeView, setActiveView] = useState('dashboard');
  const [walletAddress, setWalletAddress] = useState(null);
  const [walletBalance, setWalletBalance] = useState(null);
  const [showScanner, setShowScanner] = useState(false);
  const [showSettleUp, setShowSettleUp] = useState(false);
  const [showSOSLending, setShowSOSLending] = useState(false);
  const [expenses, setExpenses] = useState(mockExpenses);
  const [groups, setGroups] = useState(mockGroups);

  // SOS Lending & Trust Score State
  const [loans, setLoans] = useState(mockLoans);
  const [trustScore, setTrustScore] = useState(72);
  const [trustHistory, setTrustHistory] = useState(mockTrustHistory);
  const currentUser = mockUsers.find(u => u.id === 'you') || { id: 'you', name: 'You', trustScore: 72 };

  // Check for existing session on mount
  useEffect(() => {
    const checkAuth = () => {
      const user = getCurrentUser();
      if (user) {
        setCurrentAuthUser(user);
        setIsAuthenticated(true);
      }
      setIsCheckingAuth(false);
    };
    checkAuth();
  }, []);

  // Handle successful authentication
  const handleAuthSuccess = (user) => {
    setCurrentAuthUser(user);
    setIsAuthenticated(true);
  };

  // Handle logout
  const handleLogout = () => {
    logoutUser();
    setCurrentAuthUser(null);
    setIsAuthenticated(false);
  };

  // Refresh wallet balance from MetaMask
  const refreshWalletBalance = useCallback(async () => {
    if (!walletAddress || !window.ethereum) return;

    try {
      const balanceWei = await window.ethereum.request({
        method: 'eth_getBalance',
        params: [walletAddress, 'latest']
      });
      const balanceEth = parseInt(balanceWei, 16) / 1e18;
      setWalletBalance(balanceEth.toFixed(4));
      console.log('Balance refreshed:', balanceEth.toFixed(4), 'ETH');
    } catch (err) {
      console.error('Failed to refresh balance:', err);
    }
  }, [walletAddress]);

  const handleWalletConnect = (address, balance) => {
    setWalletAddress(address);
    setWalletBalance(balance);
  };

  const handleAddExpense = (expense) => {
    console.log('Adding expense to app state:', expense);
    setExpenses(prev => [expense, ...prev]);

    // If expense is assigned to a group, update that group's expenses
    if (expense.group && expense.group !== 'Personal') {
      setGroups(prev => prev.map(g => {
        if (g.name === expense.group) {
          return {
            ...g,
            expenses: [...(g.expenses || []), expense],
            totalExpenses: (g.totalExpenses || 0) + 1,
            totalAmount: (g.totalAmount || 0) + expense.amount
          };
        }
        return g;
      }));
    }
  };

  const handleAddGroup = (newGroup) => {
    console.log('Adding new group:', newGroup);
    setGroups(prev => [...prev, newGroup]);
  };

  const handleUpdateGroup = (updatedGroup) => {
    setGroups(prev => prev.map(g =>
      g.id === updatedGroup.id ? updatedGroup : g
    ));
  };

  const handleDeleteGroup = (groupId) => {
    setGroups(prev => prev.filter(g => g.id !== groupId));
  };

  const handleSettle = (expenseIds) => {
    setExpenses(prev =>
      prev.map(exp =>
        expenseIds.includes(exp.id)
          ? { ...exp, settled: true }
          : exp
      )
    );

    // Add trust score for settling
    const newScore = calculateNewScore(trustScore, 'QUICK_SETTLEMENT');
    setTrustScore(newScore);
    const event = createScoreEvent('QUICK_SETTLEMENT');
    if (event) setTrustHistory(prev => [...prev, event]);
  };

  // SOS Lending Handlers
  const handleLoanRequest = (loan) => {
    setLoans(prev => [...prev, loan]);
    console.log('Loan requested:', loan);
  };

  const handleLoanApprove = (approvedLoan) => {
    setLoans(prev => prev.map(l => l.id === approvedLoan.id ? approvedLoan : l));
    // Lender gets trust points for helping
    const newScore = calculateNewScore(trustScore, 'LENT_TO_FRIEND');
    setTrustScore(newScore);
    const event = createScoreEvent('LENT_TO_FRIEND');
    if (event) setTrustHistory(prev => [...prev, event]);
    console.log('Loan approved:', approvedLoan);
  };

  const handleLoanDecline = (declinedLoan) => {
    setLoans(prev => prev.map(l => l.id === declinedLoan.id ? declinedLoan : l));
    console.log('Loan declined:', declinedLoan);
  };

  const handleLoanRepay = (repaidLoan) => {
    setLoans(prev => prev.map(l => l.id === repaidLoan.id ? repaidLoan : l));
    // Check if repaid early or on time
    const eventType = new Date(repaidLoan.repaidAt) < new Date(repaidLoan.dueDate)
      ? 'LOAN_REPAID_EARLY'
      : 'LOAN_REPAID_ONTIME';
    const newScore = calculateNewScore(trustScore, eventType);
    setTrustScore(newScore);
    const event = createScoreEvent(eventType);
    if (event) setTrustHistory(prev => [...prev, event]);
    console.log('Loan repaid:', repaidLoan);
  };

  const renderView = () => {
    switch (activeView) {
      case 'groups':
        return (
          <Groups
            groups={groups}
            onAddGroup={handleAddGroup}
            onUpdateGroup={handleUpdateGroup}
            onDeleteGroup={handleDeleteGroup}
          />
        );
      case 'expenses':
        return (
          <Dashboard
            expenses={expenses}
            groups={groups}
            onAddExpense={() => setShowScanner(true)}
            onSettleUp={() => setShowSettleUp(true)}
            walletConnected={!!walletAddress}
            onNavigate={setActiveView}
            onSOSLending={() => setShowSOSLending(true)}
            trustScore={trustScore}
            trustHistory={trustHistory}
            loans={loans}
          />
        );
      case 'settings':
        return (
          <div className="settings-page" style={{ padding: 'var(--space-8)' }}>
            <h1 style={{ fontSize: 'var(--text-3xl)', fontWeight: 700, marginBottom: 'var(--space-6)' }}>
              Settings
            </h1>
            <div className="card" style={{ maxWidth: '600px' }}>
              <h3 style={{ marginBottom: 'var(--space-4)' }}>API Configuration</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                <div>
                  <label style={{
                    display: 'block',
                    marginBottom: 'var(--space-2)',
                    fontSize: 'var(--text-sm)',
                    color: 'var(--color-text-secondary)'
                  }}>
                    Gemini API Key
                  </label>
                  <input
                    type="password"
                    className="input"
                    placeholder="Enter your Gemini API key"
                  />
                  <p style={{
                    fontSize: 'var(--text-xs)',
                    color: 'var(--color-text-muted)',
                    marginTop: 'var(--space-1)'
                  }}>
                    Required for AI receipt categorization
                  </p>
                </div>
                <div>
                  <label style={{
                    display: 'block',
                    marginBottom: 'var(--space-2)',
                    fontSize: 'var(--text-sm)',
                    color: 'var(--color-text-secondary)'
                  }}>
                    Pinata API Key
                  </label>
                  <input
                    type="password"
                    className="input"
                    placeholder="Enter your Pinata API key"
                  />
                  <p style={{
                    fontSize: 'var(--text-xs)',
                    color: 'var(--color-text-muted)',
                    marginTop: 'var(--space-1)'
                  }}>
                    Required for IPFS receipt storage
                  </p>
                </div>
                <button className="btn btn-primary" style={{ alignSelf: 'flex-start', marginTop: 'var(--space-2)' }}>
                  Save Configuration
                </button>
              </div>
            </div>
          </div>
        );
      default:
        return (
          <Dashboard
            expenses={expenses}
            groups={groups}
            onAddExpense={() => setShowScanner(true)}
            onSettleUp={() => setShowSettleUp(true)}
            walletConnected={!!walletAddress}
            onNavigate={setActiveView}
            onSOSLending={() => setShowSOSLending(true)}
            trustScore={trustScore}
            trustHistory={trustHistory}
            loans={loans}
          />
        );
    }
  };

  // Loading state while checking auth
  if (isCheckingAuth) {
    return (
      <div className="auth-loading">
        <div className="loading-spinner"></div>
        <p>Loading Split-iT...</p>
        <style>{`
          .auth-loading {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            background: var(--color-bg-primary);
            gap: var(--space-4);
          }
          .loading-spinner {
            width: 48px;
            height: 48px;
            border: 3px solid var(--glass-border);
            border-top-color: var(--color-accent-primary);
            border-radius: 50%;
            animation: spin 1s linear infinite;
          }
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
          .auth-loading p {
            color: var(--color-text-muted);
          }
        `}</style>
      </div>
    );
  }

  // Show auth page if not authenticated
  if (!isAuthenticated) {
    return <AuthPage onAuthSuccess={handleAuthSuccess} />;
  }

  // Main authenticated app
  return (
    <div className="app">
      <Sidebar activeView={activeView} onViewChange={setActiveView} />

      <main className="main-content">
        <Header
          walletAddress={walletAddress}
          walletBalance={walletBalance}
          onWalletConnect={handleWalletConnect}
          currentUser={currentAuthUser}
          onLogout={handleLogout}
        />

        <div className="page-content">
          {renderView()}
        </div>
      </main>

      {/* Modals */}
      <ReceiptScanner
        isOpen={showScanner}
        onClose={() => setShowScanner(false)}
        onExpenseAdded={handleAddExpense}
        groups={groups}
        onAddGroup={handleAddGroup}
      />

      <SettleUp
        isOpen={showSettleUp}
        onClose={() => setShowSettleUp(false)}
        expenses={expenses}
        onSettle={handleSettle}
        walletAddress={walletAddress}
        onBalanceRefresh={refreshWalletBalance}
      />

      <SOSLending
        isOpen={showSOSLending}
        onClose={() => setShowSOSLending(false)}
        loans={loans}
        onLoanRequest={handleLoanRequest}
        onLoanApprove={handleLoanApprove}
        onLoanDecline={handleLoanDecline}
        onLoanRepay={handleLoanRepay}
        currentUser={{ ...currentUser, trustScore }}
        friends={mockFriends}
        groups={groups}
      />

      <style>{`
        .app {
          display: flex;
          min-height: 100vh;
        }
        
        .main-content {
          flex: 1;
          margin-left: 220px;
          transition: margin-left var(--transition-base);
        }
        
        .page-content {
          margin-top: 72px;
          min-height: calc(100vh - 72px);
        }
        
        @media (max-width: 1024px) {
          .main-content {
            margin-left: 72px;
          }
        }
        
        @media (max-width: 768px) {
          .main-content {
            margin-left: 0;
          }
        }
      `}</style>
    </div>
  );
}

export default App;

