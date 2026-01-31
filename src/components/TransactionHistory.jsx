import {
    Utensils,
    Car,
    Film,
    ShoppingBag,
    Zap,
    MoreHorizontal,
    ExternalLink,
    CheckCircle,
    Clock
} from 'lucide-react';
import { formatINR } from '../utils/currency';

const categoryIcons = {
    Food: Utensils,
    Transport: Car,
    Entertainment: Film,
    Shopping: ShoppingBag,
    Utilities: Zap,
    Other: MoreHorizontal
};

const categoryClasses = {
    Food: 'category-food',
    Transport: 'category-transport',
    Entertainment: 'category-entertainment',
    Shopping: 'category-shopping',
    Utilities: 'category-utilities',
    Other: 'category-other'
};

const TransactionHistory = ({ expenses }) => {
    // Sort by date (reverse chronological)
    const sortedExpenses = [...expenses].sort((a, b) =>
        new Date(b.date) - new Date(a.date)
    );

    const formatDate = (dateStr) => {
        const date = new Date(dateStr);
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        if (date.toDateString() === today.toDateString()) {
            return 'Today';
        } else if (date.toDateString() === yesterday.toDateString()) {
            return 'Yesterday';
        }
        return date.toLocaleDateString('en-IN', {
            month: 'short',
            day: 'numeric',
            year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined
        });
    };

    const truncateCID = (cid) => {
        if (!cid) return null;
        return `${cid.slice(0, 8)}...${cid.slice(-6)}`;
    };

    return (
        <div className="card-white animate-fade-in" style={{ animationDelay: '400ms' }}>
            <div className="flex justify-between items-center" style={{ marginBottom: 'var(--space-6)' }}>
                <h3 style={{ fontSize: 'var(--text-lg)', fontWeight: 600 }}>
                    Transaction History
                </h3>
                <button className="btn btn-secondary" style={{ padding: 'var(--space-2) var(--space-4)' }}>
                    View All
                </button>
            </div>

            <div className="transaction-list">
                {sortedExpenses.map((expense, index) => {
                    const Icon = categoryIcons[expense.category] || MoreHorizontal;
                    const categoryClass = categoryClasses[expense.category] || 'category-other';

                    return (
                        <div
                            key={expense.id}
                            className="transaction-item animate-slide-in"
                            style={{ animationDelay: `${index * 50}ms` }}
                        >
                            {/* Category Icon */}
                            <div className={`category-icon ${categoryClass}`}>
                                <Icon size={18} />
                            </div>

                            {/* Merchant & Details */}
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div className="flex items-center gap-2">
                                    <h4 style={{
                                        fontSize: 'var(--text-base)',
                                        fontWeight: 500,
                                        marginBottom: 'var(--space-1)'
                                    }}>
                                        {expense.merchant}
                                    </h4>
                                    {expense.settled ? (
                                        <span className="badge badge-success">
                                            <CheckCircle size={12} style={{ marginRight: '4px' }} />
                                            Settled
                                        </span>
                                    ) : (
                                        <span className="badge badge-warning">
                                            <Clock size={12} style={{ marginRight: '4px' }} />
                                            Pending
                                        </span>
                                    )}
                                </div>
                                <div className="flex items-center gap-3">
                                    <span style={{
                                        fontSize: 'var(--text-sm)',
                                        color: 'var(--color-text-muted)'
                                    }}>
                                        {formatDate(expense.date)}
                                    </span>
                                    {expense.ipfsCid && (
                                        <a
                                            href={`https://gateway.pinata.cloud/ipfs/${expense.ipfsCid}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="cid-display flex items-center gap-1"
                                            style={{ textDecoration: 'none' }}
                                        >
                                            {truncateCID(expense.ipfsCid)}
                                            <ExternalLink size={10} />
                                        </a>
                                    )}
                                </div>
                            </div>

                            {/* Group Info */}
                            {expense.group && (
                                <div style={{
                                    textAlign: 'right',
                                    marginRight: 'var(--space-4)'
                                }}>
                                    <p style={{
                                        fontSize: 'var(--text-xs)',
                                        color: 'var(--color-text-muted)',
                                        marginBottom: '2px'
                                    }}>
                                        {expense.group}
                                    </p>
                                    <p style={{
                                        fontSize: 'var(--text-xs)',
                                        color: 'var(--color-text-secondary)'
                                    }}>
                                        Split with {expense.splitWith || 3}
                                    </p>
                                </div>
                            )}

                            {/* Amount */}
                            <div style={{ textAlign: 'right', minWidth: '100px' }}>
                                <p style={{
                                    fontSize: 'var(--text-lg)',
                                    fontWeight: 600,
                                    color: expense.type === 'credit' ? 'var(--color-success)' : 'var(--color-text-primary)'
                                }}>
                                    {expense.type === 'credit' ? '+' : '-'}{formatINR(expense.amount)}
                                </p>
                                <p style={{
                                    fontSize: 'var(--text-xs)',
                                    color: 'var(--color-text-muted)'
                                }}>
                                    {expense.category}
                                </p>
                            </div>
                        </div>
                    );
                })}
            </div>

            <style>{`
        .transaction-list {
          display: flex;
          flex-direction: column;
        }
        
        .transaction-item {
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }
        
        .transaction-item:last-child {
          border-bottom: none;
        }
      `}</style>
        </div>
    );
};

export default TransactionHistory;
