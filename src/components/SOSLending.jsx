import { useState } from 'react';
import {
    X,
    Wallet,
    Send,
    Clock,
    Check,
    AlertCircle,
    Users,
    ChevronDown,
    ArrowRight,
    HandCoins,
    Repeat,
    History,
    Shield,
    Sparkles
} from 'lucide-react';
import {
    LOAN_STATUS,
    LOAN_REASONS,
    REPAYMENT_PERIODS,
    createLoanRequest,
    approveLoan,
    declineLoan,
    repayLoan,
    getDaysRemaining,
    formatLoanStatus,
    getSuggestedAmounts,
} from '../services/lendingService';
import { getTrustTier } from '../services/trustScoreService';
import { formatINR, CURRENCY_SYMBOL } from '../utils/currency';
import { TrustBadge } from './TrustScore';

/**
 * SOSLending Component
 * P2P Micro-Lending feature for friends to help each other with temporary liquidity
 */
const SOSLending = ({
    isOpen,
    onClose,
    loans = [],
    onLoanRequest,
    onLoanApprove,
    onLoanDecline,
    onLoanRepay,
    currentUser = { id: 'you', name: 'You', trustScore: 65 },
    friends = [],
    groups = [],
}) => {
    const [activeTab, setActiveTab] = useState('request'); // request, pending, active, history
    const [selectedFriend, setSelectedFriend] = useState(null);
    const [amount, setAmount] = useState('');
    const [reason, setReason] = useState(LOAN_REASONS[0].id);
    const [repaymentPeriod, setRepaymentPeriod] = useState('7days');
    const [note, setNote] = useState('');
    const [showFriendDropdown, setShowFriendDropdown] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);

    // Filter loans by category
    const pendingLoans = loans.filter(l =>
        l.status === LOAN_STATUS.PENDING &&
        (l.lenderId === currentUser.id || l.borrowerId === currentUser.id)
    );
    const activeLoans = loans.filter(l =>
        l.status === LOAN_STATUS.ACTIVE &&
        (l.lenderId === currentUser.id || l.borrowerId === currentUser.id)
    );
    const historyLoans = loans.filter(l =>
        [LOAN_STATUS.REPAID, LOAN_STATUS.CANCELLED].includes(l.status) &&
        (l.lenderId === currentUser.id || l.borrowerId === currentUser.id)
    );

    // Get suggested amounts
    const suggestedAmounts = getSuggestedAmounts();

    const handleSubmitRequest = () => {
        if (!selectedFriend || !amount) return;

        setIsProcessing(true);

        const period = REPAYMENT_PERIODS.find(p => p.id === repaymentPeriod);
        const loanRequest = createLoanRequest({
            borrowerId: currentUser.id,
            borrowerName: currentUser.name,
            lenderId: selectedFriend.id,
            lenderName: selectedFriend.name,
            amount: parseFloat(amount),
            reason,
            repaymentPeriodDays: period?.days || 7,
            note,
        });

        if (onLoanRequest) {
            onLoanRequest(loanRequest);
        }

        // Reset form
        setSelectedFriend(null);
        setAmount('');
        setNote('');
        setReason(LOAN_REASONS[0].id);
        setRepaymentPeriod('7days');
        setIsProcessing(false);
        setActiveTab('pending');
    };

    const handleApprove = (loan) => {
        if (onLoanApprove) {
            onLoanApprove(approveLoan(loan));
        }
    };

    const handleDecline = (loan) => {
        if (onLoanDecline) {
            onLoanDecline(declineLoan(loan));
        }
    };

    const handleRepay = (loan) => {
        if (onLoanRepay) {
            onLoanRepay(repayLoan(loan));
        }
    };

    if (!isOpen) return null;

    const reasonObj = LOAN_REASONS.find(r => r.id === reason);
    const userTier = getTrustTier(currentUser.trustScore || 65);

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content sos-modal" onClick={e => e.stopPropagation()}>
                {/* Header */}
                <div className="sos-header">
                    <div className="flex items-center gap-3">
                        <div className="sos-icon">
                            <HandCoins size={24} />
                        </div>
                        <div>
                            <h2>SOS Peer Liquidity</h2>
                            <p>Quick help from trusted friends</p>
                        </div>
                    </div>
                    <button className="btn btn-icon btn-secondary" onClick={onClose}>
                        <X size={18} />
                    </button>
                </div>

                {/* Tabs */}
                <div className="sos-tabs">
                    <button
                        className={`tab ${activeTab === 'request' ? 'active' : ''}`}
                        onClick={() => setActiveTab('request')}
                    >
                        <Send size={16} />
                        Request
                    </button>
                    <button
                        className={`tab ${activeTab === 'pending' ? 'active' : ''}`}
                        onClick={() => setActiveTab('pending')}
                    >
                        <Clock size={16} />
                        Pending
                        {pendingLoans.length > 0 && (
                            <span className="tab-badge">{pendingLoans.length}</span>
                        )}
                    </button>
                    <button
                        className={`tab ${activeTab === 'active' ? 'active' : ''}`}
                        onClick={() => setActiveTab('active')}
                    >
                        <Wallet size={16} />
                        Active
                        {activeLoans.length > 0 && (
                            <span className="tab-badge">{activeLoans.length}</span>
                        )}
                    </button>
                    <button
                        className={`tab ${activeTab === 'history' ? 'active' : ''}`}
                        onClick={() => setActiveTab('history')}
                    >
                        <History size={16} />
                        History
                    </button>
                </div>

                {/* Content */}
                <div className="sos-content">
                    {/* Request Tab */}
                    {activeTab === 'request' && (
                        <div className="request-form animate-fade-in">
                            {/* Trust Score Info */}
                            <div className="trust-info-banner">
                                <Shield size={18} />
                                <span>Your {userTier.name} status unlocks quick lending from friends</span>
                                <TrustBadge score={currentUser.trustScore || 65} />
                            </div>

                            {/* Select Friend */}
                            <div className="field-group">
                                <label>Ask help from</label>
                                <div className="friend-select">
                                    <button
                                        className="select-btn"
                                        onClick={() => setShowFriendDropdown(!showFriendDropdown)}
                                    >
                                        {selectedFriend ? (
                                            <div className="selected-friend">
                                                <div className="friend-avatar">{selectedFriend.name.charAt(0)}</div>
                                                <span>{selectedFriend.name}</span>
                                                <TrustBadge score={selectedFriend.trustScore || 60} />
                                            </div>
                                        ) : (
                                            <span className="placeholder">Select a trusted friend...</span>
                                        )}
                                        <ChevronDown size={16} />
                                    </button>

                                    {showFriendDropdown && (
                                        <div className="friend-dropdown">
                                            {friends.length === 0 ? (
                                                <div className="no-friends">
                                                    <Users size={24} />
                                                    <p>Add friends to your groups first</p>
                                                </div>
                                            ) : (
                                                friends.map(friend => (
                                                    <div
                                                        key={friend.id}
                                                        className={`friend-option ${selectedFriend?.id === friend.id ? 'selected' : ''}`}
                                                        onClick={() => {
                                                            setSelectedFriend(friend);
                                                            setShowFriendDropdown(false);
                                                        }}
                                                    >
                                                        <div className="friend-avatar">{friend.name.charAt(0)}</div>
                                                        <div className="friend-info">
                                                            <span className="friend-name">{friend.name}</span>
                                                            <span className="friend-meta">Available to lend</span>
                                                        </div>
                                                        <TrustBadge score={friend.trustScore || 60} />
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Amount */}
                            <div className="field-group">
                                <label>Amount needed</label>
                                <div className="amount-input-group">
                                    <span className="currency">{CURRENCY_SYMBOL}</span>
                                    <input
                                        type="number"
                                        className="input amount-input"
                                        value={amount}
                                        onChange={(e) => setAmount(e.target.value)}
                                        placeholder="Enter amount"
                                        min="100"
                                    />
                                </div>
                                <div className="suggested-amounts">
                                    {suggestedAmounts.map(amt => (
                                        <button
                                            key={amt}
                                            className={`suggested-btn ${parseFloat(amount) === amt ? 'active' : ''}`}
                                            onClick={() => setAmount(amt.toString())}
                                        >
                                            {formatINR(amt)}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Reason */}
                            <div className="field-group">
                                <label>Reason</label>
                                <div className="reason-grid">
                                    {LOAN_REASONS.map(r => (
                                        <button
                                            key={r.id}
                                            className={`reason-btn ${reason === r.id ? 'active' : ''}`}
                                            onClick={() => setReason(r.id)}
                                        >
                                            {r.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Repayment Period */}
                            <div className="field-group">
                                <label>Repayment within</label>
                                <div className="period-grid">
                                    {REPAYMENT_PERIODS.map(p => (
                                        <button
                                            key={p.id}
                                            className={`period-btn ${repaymentPeriod === p.id ? 'active' : ''}`}
                                            onClick={() => setRepaymentPeriod(p.id)}
                                        >
                                            {p.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Note */}
                            <div className="field-group">
                                <label>Add a note (optional)</label>
                                <textarea
                                    className="input"
                                    rows={2}
                                    value={note}
                                    onChange={(e) => setNote(e.target.value)}
                                    placeholder="Let them know why you need help..."
                                />
                            </div>

                            {/* Submit */}
                            <button
                                className="btn btn-primary submit-btn"
                                onClick={handleSubmitRequest}
                                disabled={!selectedFriend || !amount || isProcessing}
                            >
                                <Send size={18} />
                                Send Request
                            </button>

                            {/* Info */}
                            <p className="info-text">
                                <AlertCircle size={14} />
                                Timely repayment improves your Trust Score!
                            </p>
                        </div>
                    )}

                    {/* Pending Tab */}
                    {activeTab === 'pending' && (
                        <div className="loans-list animate-fade-in">
                            {pendingLoans.length === 0 ? (
                                <div className="empty-state">
                                    <Clock size={48} />
                                    <h3>No Pending Requests</h3>
                                    <p>Your loan requests and approvals will appear here</p>
                                </div>
                            ) : (
                                pendingLoans.map(loan => {
                                    const isLender = loan.lenderId === currentUser.id;
                                    const status = formatLoanStatus(loan.status);

                                    return (
                                        <div key={loan.id} className="loan-card">
                                            <div className="loan-header">
                                                <div className="loan-parties">
                                                    <span className="party">{isLender ? loan.borrowerName : 'You'}</span>
                                                    <ArrowRight size={14} />
                                                    <span className="party">{isLender ? 'You' : loan.lenderName}</span>
                                                </div>
                                                <span className="loan-status" style={{ color: status.color }}>
                                                    {status.icon} {status.label}
                                                </span>
                                            </div>

                                            <div className="loan-amount">{formatINR(loan.amount)}</div>

                                            <div className="loan-meta">
                                                <span>{LOAN_REASONS.find(r => r.id === loan.reason)?.label}</span>
                                                <span>•</span>
                                                <span>Repay in {loan.repaymentPeriodDays} days</span>
                                            </div>

                                            {loan.note && (
                                                <p className="loan-note">"{loan.note}"</p>
                                            )}

                                            {isLender && (
                                                <div className="loan-actions">
                                                    <button
                                                        className="btn btn-secondary"
                                                        onClick={() => handleDecline(loan)}
                                                    >
                                                        Decline
                                                    </button>
                                                    <button
                                                        className="btn btn-success"
                                                        onClick={() => handleApprove(loan)}
                                                    >
                                                        <Check size={16} />
                                                        Approve & Send
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    )}

                    {/* Active Tab */}
                    {activeTab === 'active' && (
                        <div className="loans-list animate-fade-in">
                            {activeLoans.length === 0 ? (
                                <div className="empty-state">
                                    <Wallet size={48} />
                                    <h3>No Active Loans</h3>
                                    <p>Your current loans will appear here</p>
                                </div>
                            ) : (
                                activeLoans.map(loan => {
                                    const isLender = loan.lenderId === currentUser.id;
                                    const isBorrower = loan.borrowerId === currentUser.id;
                                    const daysLeft = getDaysRemaining(loan);
                                    const isOverdue = daysLeft < 0;

                                    return (
                                        <div key={loan.id} className={`loan-card ${isOverdue ? 'overdue' : ''}`}>
                                            <div className="loan-header">
                                                <div className="loan-parties">
                                                    {isLender ? (
                                                        <>
                                                            <span className="party highlight">You lent to</span>
                                                            <span className="party">{loan.borrowerName}</span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <span className="party highlight">You owe</span>
                                                            <span className="party">{loan.lenderName}</span>
                                                        </>
                                                    )}
                                                </div>
                                                <div className={`days-badge ${isOverdue ? 'overdue' : daysLeft <= 3 ? 'urgent' : ''}`}>
                                                    {isOverdue ? (
                                                        <>{Math.abs(daysLeft)} days overdue</>
                                                    ) : (
                                                        <>{daysLeft} days left</>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="loan-amount">{formatINR(loan.amount)}</div>

                                            <div className="loan-progress">
                                                <div className="progress-bar">
                                                    <div
                                                        className="progress-fill"
                                                        style={{
                                                            width: `${Math.min(100, ((loan.repaymentPeriodDays - Math.max(0, daysLeft)) / loan.repaymentPeriodDays) * 100)}%`,
                                                            background: isOverdue ? 'var(--color-error)' : 'var(--color-accent-gradient)'
                                                        }}
                                                    />
                                                </div>
                                                <span className="due-date">
                                                    Due: {new Date(loan.dueDate).toLocaleDateString()}
                                                </span>
                                            </div>

                                            {isBorrower && (
                                                <button
                                                    className="btn btn-success repay-btn"
                                                    onClick={() => handleRepay(loan)}
                                                >
                                                    <Repeat size={16} />
                                                    Repay Now (+8 Trust Points)
                                                </button>
                                            )}
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    )}

                    {/* History Tab */}
                    {activeTab === 'history' && (
                        <div className="loans-list animate-fade-in">
                            {historyLoans.length === 0 ? (
                                <div className="empty-state">
                                    <History size={48} />
                                    <h3>No Loan History</h3>
                                    <p>Your completed transactions will appear here</p>
                                </div>
                            ) : (
                                historyLoans.map(loan => {
                                    const isLender = loan.lenderId === currentUser.id;
                                    const status = formatLoanStatus(loan.status);

                                    return (
                                        <div key={loan.id} className="loan-card history">
                                            <div className="loan-header">
                                                <div className="loan-parties">
                                                    <span className="party">
                                                        {isLender ? `Lent to ${loan.borrowerName}` : `Borrowed from ${loan.lenderName}`}
                                                    </span>
                                                </div>
                                                <span className="loan-status" style={{ color: status.color }}>
                                                    {status.icon} {status.label}
                                                </span>
                                            </div>

                                            <div className="loan-amount">{formatINR(loan.amount)}</div>

                                            <div className="loan-meta">
                                                <span>{new Date(loan.createdAt).toLocaleDateString()}</span>
                                                {loan.repaidAt && (
                                                    <>
                                                        <span>→</span>
                                                        <span>Repaid {new Date(loan.repaidAt).toLocaleDateString()}</span>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    )}
                </div>

                <style>{`
          .sos-modal {
            max-width: 560px;
            padding: 0;
            max-height: 85vh;
            display: flex;
            flex-direction: column;
          }
          
          .sos-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: var(--space-6);
            border-bottom: 1px solid var(--glass-border);
          }
          
          .sos-icon {
            width: 48px;
            height: 48px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: linear-gradient(135deg, #f59e0b, #ef4444);
            border-radius: var(--radius-lg);
            color: white;
          }
          
          .sos-header h2 {
            font-size: var(--text-xl);
            font-weight: 600;
          }
          
          .sos-header p {
            font-size: var(--text-sm);
            color: var(--color-text-muted);
          }
          
          .sos-tabs {
            display: flex;
            padding: 0 var(--space-4);
            border-bottom: 1px solid var(--glass-border);
          }
          
          .tab {
            display: flex;
            align-items: center;
            gap: var(--space-2);
            padding: var(--space-3) var(--space-4);
            background: transparent;
            border: none;
            color: var(--color-text-muted);
            font-size: var(--text-sm);
            font-weight: 500;
            cursor: pointer;
            border-bottom: 2px solid transparent;
            transition: all var(--transition-fast);
          }
          
          .tab:hover {
            color: var(--color-text-primary);
          }
          
          .tab.active {
            color: var(--color-accent-primary);
            border-bottom-color: var(--color-accent-primary);
          }
          
          .tab-badge {
            background: var(--color-accent-primary);
            color: white;
            font-size: 10px;
            padding: 2px 6px;
            border-radius: var(--radius-full);
          }
          
          .sos-content {
            flex: 1;
            overflow-y: auto;
            padding: var(--space-6);
          }
          
          .request-form {
            display: flex;
            flex-direction: column;
            gap: var(--space-5);
          }
          
          .trust-info-banner {
            display: flex;
            align-items: center;
            gap: var(--space-2);
            padding: var(--space-3) var(--space-4);
            background: rgba(59, 130, 246, 0.1);
            border: 1px solid rgba(59, 130, 246, 0.2);
            border-radius: var(--radius-lg);
            font-size: var(--text-sm);
            color: var(--color-accent-primary);
          }
          
          .field-group {
            display: flex;
            flex-direction: column;
            gap: var(--space-2);
          }
          
          .field-group label {
            font-size: var(--text-sm);
            font-weight: 500;
            color: var(--color-text-secondary);
          }
          
          .friend-select {
            position: relative;
          }
          
          .select-btn {
            display: flex;
            align-items: center;
            justify-content: space-between;
            width: 100%;
            padding: var(--space-3) var(--space-4);
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid var(--glass-border);
            border-radius: var(--radius-lg);
            color: var(--color-text-primary);
            cursor: pointer;
            transition: all var(--transition-fast);
          }
          
          .select-btn:hover {
            border-color: var(--color-accent-primary);
          }
          
          .selected-friend {
            display: flex;
            align-items: center;
            gap: var(--space-2);
          }
          
          .placeholder {
            color: var(--color-text-muted);
          }
          
          .friend-avatar {
            width: 32px;
            height: 32px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: var(--color-accent-gradient);
            border-radius: var(--radius-full);
            color: white;
            font-weight: 600;
            font-size: var(--text-sm);
          }
          
          .friend-dropdown {
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            margin-top: var(--space-1);
            background: var(--color-bg-secondary);
            border: 1px solid var(--glass-border);
            border-radius: var(--radius-lg);
            max-height: 200px;
            overflow-y: auto;
            z-index: 100;
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.4);
          }
          
          .friend-option {
            display: flex;
            align-items: center;
            gap: var(--space-3);
            padding: var(--space-3);
            cursor: pointer;
            transition: all var(--transition-fast);
          }
          
          .friend-option:hover, .friend-option.selected {
            background: rgba(255, 255, 255, 0.05);
          }
          
          .friend-info {
            flex: 1;
            display: flex;
            flex-direction: column;
          }
          
          .friend-name {
            font-size: var(--text-sm);
            font-weight: 500;
          }
          
          .friend-meta {
            font-size: var(--text-xs);
            color: var(--color-text-muted);
          }
          
          .no-friends {
            padding: var(--space-6);
            text-align: center;
            color: var(--color-text-muted);
          }
          
          .amount-input-group {
            position: relative;
          }
          
          .amount-input-group .currency {
            position: absolute;
            left: 16px;
            top: 50%;
            transform: translateY(-50%);
            color: var(--color-text-muted);
            font-size: var(--text-lg);
          }
          
          .amount-input-group .amount-input {
            padding-left: 36px;
            font-size: var(--text-xl);
            font-weight: 600;
          }
          
          .suggested-amounts {
            display: flex;
            flex-wrap: wrap;
            gap: var(--space-2);
            margin-top: var(--space-2);
          }
          
          .suggested-btn {
            padding: var(--space-1) var(--space-3);
            background: rgba(255, 255, 255, 0.03);
            border: 1px solid var(--glass-border);
            border-radius: var(--radius-full);
            color: var(--color-text-secondary);
            font-size: var(--text-sm);
            cursor: pointer;
            transition: all var(--transition-fast);
          }
          
          .suggested-btn:hover, .suggested-btn.active {
            background: rgba(59, 130, 246, 0.15);
            border-color: var(--color-accent-primary);
            color: var(--color-accent-primary);
          }
          
          .reason-grid, .period-grid {
            display: flex;
            flex-wrap: wrap;
            gap: var(--space-2);
          }
          
          .reason-btn, .period-btn {
            padding: var(--space-2) var(--space-3);
            background: rgba(255, 255, 255, 0.03);
            border: 1px solid var(--glass-border);
            border-radius: var(--radius-lg);
            color: var(--color-text-secondary);
            font-size: var(--text-sm);
            cursor: pointer;
            transition: all var(--transition-fast);
          }
          
          .reason-btn:hover, .reason-btn.active,
          .period-btn:hover, .period-btn.active {
            background: rgba(59, 130, 246, 0.15);
            border-color: var(--color-accent-primary);
            color: var(--color-accent-primary);
          }
          
          .submit-btn {
            margin-top: var(--space-2);
          }
          
          .info-text {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: var(--space-2);
            font-size: var(--text-xs);
            color: var(--color-text-muted);
          }
          
          /* Loans List */
          .loans-list {
            display: flex;
            flex-direction: column;
            gap: var(--space-4);
          }
          
          .empty-state {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: var(--space-8);
            color: var(--color-text-muted);
            text-align: center;
          }
          
          .empty-state h3 {
            margin-top: var(--space-4);
            font-size: var(--text-lg);
            color: var(--color-text-primary);
          }
          
          .empty-state p {
            margin-top: var(--space-1);
            font-size: var(--text-sm);
          }
          
          .loan-card {
            background: rgba(255, 255, 255, 0.02);
            border: 1px solid var(--glass-border);
            border-radius: var(--radius-xl);
            padding: var(--space-4);
          }
          
          .loan-card.overdue {
            border-color: rgba(239, 68, 68, 0.3);
            background: rgba(239, 68, 68, 0.05);
          }
          
          .loan-card.history {
            opacity: 0.8;
          }
          
          .loan-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: var(--space-2);
          }
          
          .loan-parties {
            display: flex;
            align-items: center;
            gap: var(--space-2);
            font-size: var(--text-sm);
          }
          
          .party {
            font-weight: 500;
          }
          
          .party.highlight {
            color: var(--color-text-muted);
          }
          
          .loan-status {
            font-size: var(--text-xs);
            font-weight: 500;
          }
          
          .loan-amount {
            font-size: var(--text-2xl);
            font-weight: 700;
            margin-bottom: var(--space-2);
          }
          
          .loan-meta {
            display: flex;
            gap: var(--space-2);
            font-size: var(--text-xs);
            color: var(--color-text-muted);
          }
          
          .loan-note {
            margin-top: var(--space-2);
            font-size: var(--text-sm);
            font-style: italic;
            color: var(--color-text-secondary);
          }
          
          .loan-actions {
            display: flex;
            gap: var(--space-2);
            margin-top: var(--space-4);
          }
          
          .loan-actions .btn {
            flex: 1;
          }
          
          .days-badge {
            padding: var(--space-1) var(--space-2);
            background: rgba(59, 130, 246, 0.15);
            color: var(--color-accent-primary);
            font-size: var(--text-xs);
            font-weight: 600;
            border-radius: var(--radius-full);
          }
          
          .days-badge.urgent {
            background: rgba(245, 158, 11, 0.15);
            color: var(--color-warning);
          }
          
          .days-badge.overdue {
            background: rgba(239, 68, 68, 0.15);
            color: var(--color-error);
          }
          
          .loan-progress {
            margin: var(--space-3) 0;
          }
          
          .progress-bar {
            height: 6px;
            background: rgba(255, 255, 255, 0.1);
            border-radius: var(--radius-full);
            overflow: hidden;
          }
          
          .progress-fill {
            height: 100%;
            border-radius: var(--radius-full);
            transition: width 0.3s ease;
          }
          
          .due-date {
            font-size: var(--text-xs);
            color: var(--color-text-muted);
            margin-top: var(--space-1);
            display: block;
          }
          
          .repay-btn {
            width: 100%;
            margin-top: var(--space-3);
          }
        `}</style>
            </div>
        </div>
    );
};

export default SOSLending;
