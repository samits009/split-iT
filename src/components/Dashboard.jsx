import { useState, useEffect } from 'react';
import {
  Wallet,
  TrendingUp,
  Users,
  Clock,
  Plus,
  ArrowUpRight,
  Receipt,
  Zap,
  HandCoins,
  Shield,
  Sparkles
} from 'lucide-react';
import Charts from './Charts';
import TransactionHistory from './TransactionHistory';
import { TrustScoreCard, TrustBadge } from './TrustScore';
import { formatINR } from '../utils/currency';
import { getTrustTier } from '../services/trustScoreService';
import { LOAN_STATUS } from '../services/lendingService';

const Dashboard = ({
  expenses = [],
  groups = [],
  onAddExpense,
  onSettleUp,
  walletConnected,
  onNavigate,
  onSOSLending,
  trustScore = 65,
  trustHistory = [],
  loans = []
}) => {
  const [totalSpent, setTotalSpent] = useState(0);
  const [pendingSettlements, setPendingSettlements] = useState(0);

  useEffect(() => {
    // Calculate totals from expenses prop
    const total = expenses.reduce((sum, exp) => sum + (exp.amount || 0), 0);
    setTotalSpent(total);

    const pending = expenses.filter(exp => !exp.settled).length;
    setPendingSettlements(pending);
  }, [expenses]); // Recalculate when expenses change

  // Handle stat card clicks
  const handleStatClick = (actionType) => {
    switch (actionType) {
      case 'expenses':
        if (onNavigate) onNavigate('expenses');
        break;
      case 'groups':
        if (onNavigate) onNavigate('groups');
        break;
      case 'settlements':
        if (onSettleUp) onSettleUp();
        break;
      case 'owed':
        if (onSettleUp) onSettleUp();
        break;
      default:
        break;
    }
  };

  const statCards = [
    {
      title: 'Total Spent',
      value: formatINR(totalSpent),
      subtitle: 'This month',
      icon: TrendingUp,
      color: 'var(--color-accent-primary)',
      action: 'expenses'
    },
    {
      title: 'Active Groups',
      value: groups.length,
      subtitle: `${groups.reduce((sum, g) => sum + (g.members?.length || 0), 0)} members total`,
      icon: Users,
      color: 'var(--color-accent-secondary)',
      action: 'groups'
    },
    {
      title: 'Pending Settlements',
      value: pendingSettlements,
      subtitle: 'Awaiting action',
      icon: Clock,
      color: 'var(--color-warning)',
      action: 'settlements'
    },
    {
      title: 'You Are Owed',
      value: formatINR(28428),
      subtitle: 'From 3 people',
      icon: Wallet,
      color: 'var(--color-success)',
      action: 'owed'
    }
  ];

  return (
    <div className="dashboard">
      {/* Header Section */}
      <div className="dashboard-header animate-fade-in">
        <div>
          <h1 style={{ fontSize: 'var(--text-3xl)', fontWeight: 700, marginBottom: 'var(--space-2)' }}>
            Welcome back<span className="text-gradient">!</span>
          </h1>
          <p style={{ color: 'var(--color-text-secondary)' }}>
            Here's your expense overview for January 2026
          </p>
        </div>
        <div className="flex gap-3">
          <button className="btn btn-sos" onClick={onSOSLending}>
            <HandCoins size={18} />
            SOS Lending
          </button>
          <button className="btn btn-secondary" onClick={onSettleUp}>
            <Zap size={18} />
            Settle Up
          </button>
          <button className="btn btn-primary" onClick={onAddExpense}>
            <Plus size={18} />
            Add Expense
          </button>
        </div>
      </div>

      {/* Stats Grid - Now Clickable */}
      <div className="grid grid-cols-4" style={{ marginTop: 'var(--space-8)' }}>
        {statCards.map((stat, index) => (
          <div
            key={stat.title}
            className="card-stat animate-fade-in stat-card-clickable"
            style={{
              animationDelay: `${index * 100}ms`,
              '--accent-color': stat.color
            }}
            onClick={() => handleStatClick(stat.action)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && handleStatClick(stat.action)}
          >
            <div className="flex justify-between items-center" style={{ marginBottom: 'var(--space-4)' }}>
              <div
                className="category-icon"
                style={{
                  background: `${stat.color}20`,
                  color: stat.color
                }}
              >
                <stat.icon size={20} />
              </div>
              <ArrowUpRight size={16} className="stat-arrow" style={{ color: 'var(--color-text-muted)' }} />
            </div>
            <h3 style={{
              fontSize: 'var(--text-2xl)',
              fontWeight: 700,
              marginBottom: 'var(--space-1)'
            }}>
              {stat.value}
            </h3>
            <p style={{
              fontSize: 'var(--text-sm)',
              color: 'var(--color-text-secondary)',
              marginBottom: 'var(--space-1)'
            }}>
              {stat.title}
            </p>
            <p style={{
              fontSize: 'var(--text-xs)',
              color: 'var(--color-text-muted)'
            }}>
              {stat.subtitle}
            </p>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-2" style={{ marginTop: 'var(--space-8)' }}>
        <Charts expenses={expenses} />
      </div>

      {/* Feature Cards - Trust Score & SOS Lending */}
      <div className="feature-cards-grid" style={{ marginTop: 'var(--space-8)' }}>
        {/* Trust Score Card */}
        <div className="feature-card trust-score-feature">
          <div className="feature-card-header">
            <div className="feature-icon" style={{ background: 'linear-gradient(135deg, #60a5fa, #a78bfa)' }}>
              <Shield size={20} />
            </div>
            <div>
              <h3>Your Trust Score</h3>
              <p>Reputation in your network</p>
            </div>
            <TrustBadge score={trustScore} />
          </div>
          <div className="trust-score-display">
            <div className="score-circle-mini">
              <span className="score-value">{trustScore}</span>
              <span className="score-max">/100</span>
            </div>
            <div className="score-tier">
              <span className="tier-emoji">{getTrustTier(trustScore).emoji}</span>
              <span className="tier-name">{getTrustTier(trustScore).name} Level</span>
            </div>
          </div>
          <div className="trust-tips">
            <Sparkles size={14} />
            <span>Settle bills quickly to boost your score!</span>
          </div>
        </div>

        {/* SOS Lending Card */}
        <div className="feature-card sos-lending-feature" onClick={onSOSLending}>
          <div className="feature-card-header">
            <div className="feature-icon" style={{ background: 'linear-gradient(135deg, #f59e0b, #ef4444)' }}>
              <HandCoins size={20} />
            </div>
            <div>
              <h3>SOS Peer Liquidity</h3>
              <p>Quick help from friends</p>
            </div>
          </div>
          <div className="sos-stats">
            <div className="sos-stat">
              <span className="stat-number">{loans.filter(l => l.status === LOAN_STATUS.ACTIVE && l.borrowerId === 'you').length}</span>
              <span className="stat-label">Active Loans</span>
            </div>
            <div className="sos-stat">
              <span className="stat-number">{loans.filter(l => l.status === LOAN_STATUS.PENDING && l.lenderId === 'you').length}</span>
              <span className="stat-label">Pending Requests</span>
            </div>
          </div>
          <button className="btn btn-sos-small">
            <HandCoins size={14} />
            Request or Approve Loan
          </button>
        </div>
      </div>

      {/* Transaction History */}
      <div style={{ marginTop: 'var(--space-8)' }}>
        <TransactionHistory expenses={expenses} />
      </div>

      <style>{`
        .dashboard {
          padding: var(--space-6);
          max-width: 1600px;
          margin: 0 auto;
        }
        
        .dashboard-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: var(--space-4);
        }
        
        .btn-sos {
          background: linear-gradient(135deg, #f59e0b, #ef4444);
          color: white;
          border: none;
        }
        
        .btn-sos:hover {
          background: linear-gradient(135deg, #d97706, #dc2626);
          transform: translateY(-1px);
        }
        
        .stat-card-clickable {
          cursor: pointer;
          transition: all var(--transition-base);
        }
        
        .stat-card-clickable:hover {
          transform: translateY(-4px);
          box-shadow: var(--shadow-glow);
        }
        
        .stat-card-clickable:hover .stat-arrow {
          color: var(--color-accent-primary) !important;
          transform: translate(2px, -2px);
        }
        
        .stat-arrow {
          transition: all var(--transition-fast);
        }
        
        .stat-card-clickable:focus {
          outline: 2px solid var(--color-accent-primary);
          outline-offset: 2px;
        }
        
        /* Feature Cards Grid */
        .feature-cards-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: var(--space-6);
        }
        
        .feature-card {
          background: var(--glass-bg);
          border: 1px solid var(--glass-border);
          border-radius: var(--radius-xl);
          padding: var(--space-5);
          transition: all var(--transition-base);
        }
        
        .feature-card-header {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          margin-bottom: var(--space-4);
        }
        
        .feature-card-header h3 {
          font-size: var(--text-base);
          font-weight: 600;
        }
        
        .feature-card-header p {
          font-size: var(--text-xs);
          color: var(--color-text-muted);
        }
        
        .feature-card-header > div:nth-child(2) {
          flex: 1;
        }
        
        .feature-icon {
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: var(--radius-lg);
          color: white;
        }
        
        /* Trust Score Display */
        .trust-score-display {
          display: flex;
          align-items: center;
          gap: var(--space-6);
          padding: var(--space-4);
          background: rgba(255, 255, 255, 0.02);
          border-radius: var(--radius-lg);
          margin-bottom: var(--space-4);
        }
        
        .score-circle-mini {
          display: flex;
          align-items: baseline;
          gap: 2px;
        }
        
        .score-circle-mini .score-value {
          font-size: var(--text-4xl);
          font-weight: 700;
          color: var(--color-accent-primary);
        }
        
        .score-circle-mini .score-max {
          font-size: var(--text-lg);
          color: var(--color-text-muted);
        }
        
        .score-tier {
          display: flex;
          flex-direction: column;
          gap: var(--space-1);
        }
        
        .score-tier .tier-emoji {
          font-size: 32px;
        }
        
        .score-tier .tier-name {
          font-size: var(--text-sm);
          font-weight: 600;
          color: var(--color-text-secondary);
        }
        
        .trust-tips {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          padding: var(--space-3);
          background: rgba(96, 165, 250, 0.1);
          border-radius: var(--radius-md);
          font-size: var(--text-sm);
          color: var(--color-accent-primary);
        }
        
        /* SOS Lending Card */
        .sos-lending-feature {
          cursor: pointer;
        }
        
        .sos-lending-feature:hover {
          border-color: rgba(245, 158, 11, 0.4);
          box-shadow: 0 0 20px rgba(245, 158, 11, 0.1);
        }
        
        .sos-stats {
          display: flex;
          gap: var(--space-6);
          padding: var(--space-4);
          background: rgba(255, 255, 255, 0.02);
          border-radius: var(--radius-lg);
          margin-bottom: var(--space-4);
        }
        
        .sos-stat {
          display: flex;
          flex-direction: column;
          gap: var(--space-1);
        }
        
        .sos-stat .stat-number {
          font-size: var(--text-3xl);
          font-weight: 700;
          color: var(--color-warning);
        }
        
        .sos-stat .stat-label {
          font-size: var(--text-xs);
          color: var(--color-text-muted);
        }
        
        .btn-sos-small {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: var(--space-2);
          padding: var(--space-3);
          background: linear-gradient(135deg, rgba(245, 158, 11, 0.2), rgba(239, 68, 68, 0.2));
          border: 1px solid rgba(245, 158, 11, 0.3);
          border-radius: var(--radius-lg);
          color: var(--color-warning);
          font-size: var(--text-sm);
          font-weight: 500;
          cursor: pointer;
          transition: all var(--transition-fast);
        }
        
        .btn-sos-small:hover {
          background: linear-gradient(135deg, rgba(245, 158, 11, 0.3), rgba(239, 68, 68, 0.3));
        }
        
        @media (max-width: 1024px) {
          .feature-cards-grid {
            grid-template-columns: 1fr;
          }
        }
        
        @media (max-width: 768px) {
          .dashboard-header {
            flex-direction: column;
            align-items: flex-start;
          }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
