/**
 * Trust Score Service
 * Gamification system for tracking user reliability and trustworthiness
 * 
 * Score Range: 0-100
 * - 90-100: Excellent (🌟 Diamond)
 * - 75-89: Great (💎 Platinum)  
 * - 60-74: Good (🥇 Gold)
 * - 40-59: Fair (🥈 Silver)
 * - 20-39: Poor (🥉 Bronze)
 * - 0-19: Critical (⚠️ At Risk)
 */

// Score change reasons and their point values
export const SCORE_EVENTS = {
    // Positive events
    INSTANT_SETTLEMENT: { points: 8, label: 'Instant Settlement', description: 'Settled within 1 hour' },
    QUICK_SETTLEMENT: { points: 5, label: 'Quick Settlement', description: 'Settled within 24 hours' },
    NORMAL_SETTLEMENT: { points: 2, label: 'On-time Settlement', description: 'Settled within 3 days' },
    BILL_VERIFIED: { points: 3, label: 'Bill Verified', description: 'Verified expense receipt' },
    LOAN_REPAID_EARLY: { points: 12, label: 'Early Loan Repayment', description: 'Repaid loan before due date' },
    LOAN_REPAID_ONTIME: { points: 8, label: 'Loan Repaid', description: 'Repaid loan on time' },
    LENT_TO_FRIEND: { points: 5, label: 'Helped a Friend', description: 'Provided SOS lending' },
    CONSECUTIVE_SETTLEMENTS: { points: 3, label: 'Settlement Streak', description: 'Multiple consecutive on-time settlements' },

    // Negative events
    DELAYED_SETTLEMENT: { points: -5, label: 'Delayed Settlement', description: 'Settlement took over 7 days' },
    VERY_DELAYED_SETTLEMENT: { points: -10, label: 'Very Delayed', description: 'Settlement took over 14 days' },
    LOAN_OVERDUE: { points: -8, label: 'Loan Overdue', description: 'Loan repayment is overdue' },
    LOAN_DEFAULTED: { points: -20, label: 'Loan Default', description: 'Failed to repay loan' },
    DISPUTED_EXPENSE: { points: -3, label: 'Expense Disputed', description: 'Expense was disputed by group' },
};

// Trust level tiers
export const TRUST_TIERS = [
    { min: 90, max: 100, name: 'Diamond', emoji: '💎', color: '#60a5fa', gradient: 'linear-gradient(135deg, #60a5fa, #a78bfa)' },
    { min: 75, max: 89, name: 'Platinum', emoji: '🌟', color: '#a78bfa', gradient: 'linear-gradient(135deg, #a78bfa, #c084fc)' },
    { min: 60, max: 74, name: 'Gold', emoji: '🥇', color: '#fbbf24', gradient: 'linear-gradient(135deg, #fbbf24, #f59e0b)' },
    { min: 40, max: 59, name: 'Silver', emoji: '🥈', color: '#94a3b8', gradient: 'linear-gradient(135deg, #94a3b8, #cbd5e1)' },
    { min: 20, max: 39, name: 'Bronze', emoji: '🥉', color: '#d97706', gradient: 'linear-gradient(135deg, #d97706, #b45309)' },
    { min: 0, max: 19, name: 'At Risk', emoji: '⚠️', color: '#ef4444', gradient: 'linear-gradient(135deg, #ef4444, #dc2626)' },
];

/**
 * Get the trust tier for a given score
 */
export const getTrustTier = (score) => {
    return TRUST_TIERS.find(tier => score >= tier.min && score <= tier.max) || TRUST_TIERS[TRUST_TIERS.length - 1];
};

/**
 * Calculate new score after an event
 */
export const calculateNewScore = (currentScore, eventType) => {
    const event = SCORE_EVENTS[eventType];
    if (!event) return currentScore;

    const newScore = currentScore + event.points;
    return Math.max(0, Math.min(100, newScore)); // Clamp between 0-100
};

/**
 * Get settlement event based on time difference
 */
export const getSettlementEvent = (settlementTimeMs) => {
    const hours = settlementTimeMs / (1000 * 60 * 60);
    const days = hours / 24;

    if (hours <= 1) return 'INSTANT_SETTLEMENT';
    if (hours <= 24) return 'QUICK_SETTLEMENT';
    if (days <= 3) return 'NORMAL_SETTLEMENT';
    if (days <= 7) return null; // No change
    if (days <= 14) return 'DELAYED_SETTLEMENT';
    return 'VERY_DELAYED_SETTLEMENT';
};

/**
 * Create a score history entry
 */
export const createScoreEvent = (eventType, metadata = {}) => {
    const event = SCORE_EVENTS[eventType];
    if (!event) return null;

    return {
        id: Date.now(),
        type: eventType,
        points: event.points,
        label: event.label,
        description: event.description,
        timestamp: new Date().toISOString(),
        ...metadata,
    };
};

/**
 * Initialize a new user's trust score
 */
export const initializeUserScore = (userId, userName) => {
    return {
        id: `score_${userId}`,
        userId,
        userName,
        score: 65, // Start at "Good" level
        history: [
            createScoreEvent('NORMAL_SETTLEMENT', { note: 'Initial trust score' }),
        ],
        streakCount: 0,
        totalSettlements: 0,
        onTimeSettlements: 0,
        loansGiven: 0,
        loansRepaid: 0,
        lastUpdated: new Date().toISOString(),
    };
};

/**
 * Format score change for display
 */
export const formatScoreChange = (points) => {
    if (points > 0) return `+${points}`;
    return points.toString();
};

/**
 * Get lending eligibility based on trust score
 */
export const getLendingEligibility = (score) => {
    if (score >= 60) {
        return {
            eligible: true,
            maxLoanAmount: score >= 80 ? 10000 : score >= 70 ? 5000 : 2500,
            message: 'Eligible for SOS lending',
        };
    }
    return {
        eligible: false,
        maxLoanAmount: 0,
        message: 'Build your trust score to unlock SOS lending',
    };
};
