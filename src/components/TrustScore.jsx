import { useState } from 'react';
import {
    Shield,
    TrendingUp,
    TrendingDown,
    Award,
    Clock,
    CheckCircle,
    XCircle,
    ChevronDown,
    ChevronUp,
    Sparkles,
    Info
} from 'lucide-react';
import { getTrustTier, formatScoreChange, SCORE_EVENTS } from '../services/trustScoreService';

/**
 * TrustScore Component
 * Displays a user's trust score with visual indicators and history
 */
const TrustScore = ({
    score = 65,
    history = [],
    userName = 'You',
    showHistory = true,
    size = 'medium', // small, medium, large
    showDetails = true
}) => {
    const [expanded, setExpanded] = useState(false);
    const tier = getTrustTier(score);

    // Size configurations
    const sizes = {
        small: { circle: 60, fontSize: 'text-lg', iconSize: 14 },
        medium: { circle: 100, fontSize: 'text-3xl', iconSize: 20 },
        large: { circle: 140, fontSize: 'text-4xl', iconSize: 28 },
    };
    const sizeConfig = sizes[size] || sizes.medium;

    // Calculate circumference for progress ring
    const radius = (sizeConfig.circle - 8) / 2;
    const circumference = 2 * Math.PI * radius;
    const progress = (score / 100) * circumference;

    // Get recent history (last 5 events)
    const recentHistory = history.slice(-5).reverse();

    return (
        <div className="trust-score-container">
            {/* Main Score Display */}
            <div className="score-display">
                <div className="score-circle" style={{ width: sizeConfig.circle, height: sizeConfig.circle }}>
                    {/* Background circle */}
                    <svg className="score-ring" width={sizeConfig.circle} height={sizeConfig.circle}>
                        <circle
                            cx={sizeConfig.circle / 2}
                            cy={sizeConfig.circle / 2}
                            r={radius}
                            fill="none"
                            stroke="rgba(255, 255, 255, 0.1)"
                            strokeWidth="6"
                        />
                        {/* Progress circle */}
                        <circle
                            cx={sizeConfig.circle / 2}
                            cy={sizeConfig.circle / 2}
                            r={radius}
                            fill="none"
                            stroke={tier.color}
                            strokeWidth="6"
                            strokeDasharray={circumference}
                            strokeDashoffset={circumference - progress}
                            strokeLinecap="round"
                            style={{
                                transform: 'rotate(-90deg)',
                                transformOrigin: 'center',
                                transition: 'stroke-dashoffset 0.5s ease-out',
                                filter: `drop-shadow(0 0 8px ${tier.color}50)`
                            }}
                        />
                    </svg>
                    {/* Score value */}
                    <div className="score-value">
                        <span className={sizeConfig.fontSize}>{score}</span>
                    </div>
                </div>

                {showDetails && (
                    <div className="score-details">
                        <div className="tier-badge" style={{ background: tier.gradient }}>
                            <span className="tier-emoji">{tier.emoji}</span>
                            <span className="tier-name">{tier.name}</span>
                        </div>
                        <p className="score-label">Trust Score</p>
                        <p className="user-name">{userName}</p>
                    </div>
                )}
            </div>

            {/* Score History Toggle */}
            {showHistory && history.length > 0 && (
                <div className="history-section">
                    <button
                        className="history-toggle"
                        onClick={() => setExpanded(!expanded)}
                    >
                        <Clock size={14} />
                        <span>Recent Activity</span>
                        {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>

                    {expanded && (
                        <div className="history-list animate-fade-in">
                            {recentHistory.map((event, index) => (
                                <div key={event.id || index} className="history-item">
                                    <div className={`event-icon ${event.points >= 0 ? 'positive' : 'negative'}`}>
                                        {event.points >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                                    </div>
                                    <div className="event-details">
                                        <span className="event-label">{event.label}</span>
                                        <span className="event-time">
                                            {new Date(event.timestamp).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <span className={`event-points ${event.points >= 0 ? 'positive' : 'negative'}`}>
                                        {formatScoreChange(event.points)}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            <style>{`
        .trust-score-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: var(--space-4);
        }
        
        .score-display {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: var(--space-3);
        }
        
        .score-circle {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .score-ring {
          position: absolute;
          top: 0;
          left: 0;
        }
        
        .score-value {
          display: flex;
          flex-direction: column;
          align-items: center;
          z-index: 1;
        }
        
        .score-value span {
          font-weight: 700;
          color: var(--color-text-primary);
        }
        
        .score-details {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: var(--space-1);
        }
        
        .tier-badge {
          display: inline-flex;
          align-items: center;
          gap: var(--space-1);
          padding: var(--space-1) var(--space-3);
          border-radius: var(--radius-full);
          font-size: var(--text-sm);
          font-weight: 600;
          color: white;
        }
        
        .tier-emoji {
          font-size: var(--text-base);
        }
        
        .score-label {
          font-size: var(--text-xs);
          color: var(--color-text-muted);
          text-transform: uppercase;
          letter-spacing: 1px;
        }
        
        .user-name {
          font-size: var(--text-sm);
          color: var(--color-text-secondary);
          font-weight: 500;
        }
        
        .history-section {
          width: 100%;
          max-width: 280px;
        }
        
        .history-toggle {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: var(--space-2);
          width: 100%;
          padding: var(--space-2) var(--space-3);
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--glass-border);
          border-radius: var(--radius-lg);
          color: var(--color-text-secondary);
          font-size: var(--text-sm);
          cursor: pointer;
          transition: all var(--transition-fast);
        }
        
        .history-toggle:hover {
          background: rgba(255, 255, 255, 0.06);
          color: var(--color-text-primary);
        }
        
        .history-list {
          margin-top: var(--space-2);
          display: flex;
          flex-direction: column;
          gap: var(--space-2);
        }
        
        .history-item {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          padding: var(--space-2) var(--space-3);
          background: rgba(255, 255, 255, 0.02);
          border-radius: var(--radius-md);
        }
        
        .event-icon {
          width: 24px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: var(--radius-full);
        }
        
        .event-icon.positive {
          background: rgba(16, 185, 129, 0.15);
          color: var(--color-success);
        }
        
        .event-icon.negative {
          background: rgba(239, 68, 68, 0.15);
          color: var(--color-error);
        }
        
        .event-details {
          flex: 1;
          display: flex;
          flex-direction: column;
        }
        
        .event-label {
          font-size: var(--text-sm);
          color: var(--color-text-primary);
        }
        
        .event-time {
          font-size: var(--text-xs);
          color: var(--color-text-muted);
        }
        
        .event-points {
          font-size: var(--text-sm);
          font-weight: 600;
        }
        
        .event-points.positive {
          color: var(--color-success);
        }
        
        .event-points.negative {
          color: var(--color-error);
        }
      `}</style>
        </div>
    );
};

/**
 * TrustBadge - Compact trust score display for lists
 */
export const TrustBadge = ({ score = 65, size = 'small', showScore = true }) => {
    const tier = getTrustTier(score);

    return (
        <div
            className="trust-badge"
            title={`${tier.name} Trust Level (${score}/100)`}
            style={{ background: `${tier.color}20`, color: tier.color }}
        >
            <span className="badge-emoji">{tier.emoji}</span>
            {showScore && <span className="badge-score">{score}</span>}

            <style>{`
        .trust-badge {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 2px 8px;
          border-radius: var(--radius-full);
          font-size: var(--text-xs);
          font-weight: 600;
        }
        
        .badge-emoji {
          font-size: 12px;
        }
        
        .badge-score {
          font-family: var(--font-mono);
        }
      `}</style>
        </div>
    );
};

/**
 * TrustScoreCard - Dashboard card showing trust score summary
 */
export const TrustScoreCard = ({ score = 65, history = [], onViewDetails }) => {
    const tier = getTrustTier(score);
    const recentPositive = history.filter(e => e.points > 0).length;
    const recentNegative = history.filter(e => e.points < 0).length;

    return (
        <div className="trust-card card">
            <div className="card-header">
                <div className="header-icon" style={{ background: tier.gradient }}>
                    <Shield size={20} color="white" />
                </div>
                <div className="header-text">
                    <h3>Trust Score</h3>
                    <p>Your reputation level</p>
                </div>
                <div className="tier-display">
                    <span className="tier-emoji-large">{tier.emoji}</span>
                    <span className="tier-label">{tier.name}</span>
                </div>
            </div>

            <div className="card-body">
                <div className="score-bar">
                    <div
                        className="score-fill"
                        style={{
                            width: `${score}%`,
                            background: tier.gradient
                        }}
                    />
                </div>
                <div className="score-meta">
                    <span className="score-number">{score}/100</span>
                    <div className="score-changes">
                        {recentPositive > 0 && (
                            <span className="change positive">
                                <TrendingUp size={12} />
                                {recentPositive}
                            </span>
                        )}
                        {recentNegative > 0 && (
                            <span className="change negative">
                                <TrendingDown size={12} />
                                {recentNegative}
                            </span>
                        )}
                    </div>
                </div>
            </div>

            {onViewDetails && (
                <button className="view-details-btn" onClick={onViewDetails}>
                    <Sparkles size={14} />
                    View Score Details
                </button>
            )}

            <style>{`
        .trust-card {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
        }
        
        .card-header {
          display: flex;
          align-items: center;
          gap: var(--space-3);
        }
        
        .header-icon {
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: var(--radius-lg);
        }
        
        .header-text {
          flex: 1;
        }
        
        .header-text h3 {
          font-size: var(--text-base);
          font-weight: 600;
          margin-bottom: 2px;
        }
        
        .header-text p {
          font-size: var(--text-xs);
          color: var(--color-text-muted);
        }
        
        .tier-display {
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        
        .tier-emoji-large {
          font-size: 24px;
        }
        
        .tier-label {
          font-size: var(--text-xs);
          font-weight: 600;
          color: var(--color-text-secondary);
        }
        
        .card-body {
          display: flex;
          flex-direction: column;
          gap: var(--space-2);
        }
        
        .score-bar {
          height: 8px;
          background: rgba(255, 255, 255, 0.1);
          border-radius: var(--radius-full);
          overflow: hidden;
        }
        
        .score-fill {
          height: 100%;
          border-radius: var(--radius-full);
          transition: width 0.5s ease-out;
        }
        
        .score-meta {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        
        .score-number {
          font-size: var(--text-sm);
          font-weight: 600;
          font-family: var(--font-mono);
        }
        
        .score-changes {
          display: flex;
          gap: var(--space-2);
        }
        
        .change {
          display: inline-flex;
          align-items: center;
          gap: 2px;
          font-size: var(--text-xs);
          font-weight: 500;
        }
        
        .change.positive {
          color: var(--color-success);
        }
        
        .change.negative {
          color: var(--color-error);
        }
        
        .view-details-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: var(--space-2);
          padding: var(--space-2) var(--space-3);
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--glass-border);
          border-radius: var(--radius-md);
          color: var(--color-text-secondary);
          font-size: var(--text-sm);
          cursor: pointer;
          transition: all var(--transition-fast);
        }
        
        .view-details-btn:hover {
          background: rgba(255, 255, 255, 0.06);
          color: var(--color-accent-primary);
        }
      `}</style>
        </div>
    );
};

export default TrustScore;
