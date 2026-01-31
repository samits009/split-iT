/**
 * SOS Peer Liquidity Service
 * P2P Micro-Lending System for friends to help each other with temporary liquidity needs
 * 
 * Loan States:
 * - PENDING: Loan requested, awaiting lender approval
 * - ACTIVE: Loan approved and funds transferred
 * - REPAID: Loan has been repaid in full
 * - OVERDUE: Loan repayment is past due date
 * - CANCELLED: Loan request was cancelled or declined
 */

export const LOAN_STATUS = {
    PENDING: 'pending',
    ACTIVE: 'active',
    REPAID: 'repaid',
    OVERDUE: 'overdue',
    CANCELLED: 'cancelled',
};

export const LOAN_REASONS = [
    { id: 'emergency', label: '🚨 Emergency', description: 'Urgent unexpected expense' },
    { id: 'medical', label: '🏥 Medical', description: 'Health-related expense' },
    { id: 'bills', label: '📄 Bills', description: 'Utility or recurring bills' },
    { id: 'food', label: '🍕 Food & Essentials', description: 'Daily necessities' },
    { id: 'travel', label: '🚗 Travel', description: 'Transportation needs' },
    { id: 'group_expense', label: '👥 Group Expense', description: 'Cover group expense share' },
    { id: 'other', label: '📌 Other', description: 'Other reason' },
];

export const REPAYMENT_PERIODS = [
    { id: '1day', label: '1 Day', days: 1 },
    { id: '3days', label: '3 Days', days: 3 },
    { id: '7days', label: '1 Week', days: 7 },
    { id: '14days', label: '2 Weeks', days: 14 },
    { id: '30days', label: '1 Month', days: 30 },
];

/**
 * Create a new loan request
 */
export const createLoanRequest = ({
    borrowerId,
    borrowerName,
    lenderId,
    lenderName,
    amount,
    reason,
    repaymentPeriodDays,
    note = '',
    groupId = null,
}) => {
    const now = new Date();
    const dueDate = new Date(now.getTime() + repaymentPeriodDays * 24 * 60 * 60 * 1000);

    return {
        id: `loan_${Date.now()}`,
        borrowerId,
        borrowerName,
        lenderId,
        lenderName,
        amount: parseFloat(amount),
        reason,
        note,
        status: LOAN_STATUS.PENDING,
        groupId,
        repaymentPeriodDays,
        createdAt: now.toISOString(),
        approvedAt: null,
        dueDate: dueDate.toISOString(),
        repaidAt: null,
        repaymentTxHash: null,
    };
};

/**
 * Approve a loan request
 */
export const approveLoan = (loan) => {
    const now = new Date();
    const dueDate = new Date(now.getTime() + loan.repaymentPeriodDays * 24 * 60 * 60 * 1000);

    return {
        ...loan,
        status: LOAN_STATUS.ACTIVE,
        approvedAt: now.toISOString(),
        dueDate: dueDate.toISOString(),
    };
};

/**
 * Decline/cancel a loan request
 */
export const declineLoan = (loan, reason = 'Declined by lender') => {
    return {
        ...loan,
        status: LOAN_STATUS.CANCELLED,
        cancelledAt: new Date().toISOString(),
        cancelReason: reason,
    };
};

/**
 * Mark loan as repaid
 */
export const repayLoan = (loan, txHash = null) => {
    return {
        ...loan,
        status: LOAN_STATUS.REPAID,
        repaidAt: new Date().toISOString(),
        repaymentTxHash: txHash,
    };
};

/**
 * Check if loan is overdue
 */
export const isLoanOverdue = (loan) => {
    if (loan.status !== LOAN_STATUS.ACTIVE) return false;
    return new Date() > new Date(loan.dueDate);
};

/**
 * Get days remaining until due date
 */
export const getDaysRemaining = (loan) => {
    if (loan.status !== LOAN_STATUS.ACTIVE) return null;
    const now = new Date();
    const due = new Date(loan.dueDate);
    const diff = due - now;
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

/**
 * Calculate suggested loan amounts based on group expenses
 */
export const getSuggestedAmounts = (groupExpenses = [], memberShare = 0) => {
    const suggestions = [500, 1000, 2000, 5000];

    if (memberShare > 0) {
        // Add the exact member share as a suggestion
        suggestions.unshift(Math.ceil(memberShare));
    }

    return [...new Set(suggestions)].sort((a, b) => a - b).slice(0, 5);
};

/**
 * Get loan summary for a user
 */
export const getUserLoanSummary = (loans, userId) => {
    const asLender = loans.filter(l => l.lenderId === userId);
    const asBorrower = loans.filter(l => l.borrowerId === userId);

    return {
        totalLent: asLender.filter(l => l.status !== LOAN_STATUS.CANCELLED)
            .reduce((sum, l) => sum + l.amount, 0),
        totalBorrowed: asBorrower.filter(l => l.status !== LOAN_STATUS.CANCELLED)
            .reduce((sum, l) => sum + l.amount, 0),
        activeLoansGiven: asLender.filter(l => l.status === LOAN_STATUS.ACTIVE).length,
        activeLoansReceived: asBorrower.filter(l => l.status === LOAN_STATUS.ACTIVE).length,
        pendingRequests: asBorrower.filter(l => l.status === LOAN_STATUS.PENDING).length,
        pendingApprovals: asLender.filter(l => l.status === LOAN_STATUS.PENDING).length,
        repaidLoans: asBorrower.filter(l => l.status === LOAN_STATUS.REPAID).length,
        overdueLoans: asBorrower.filter(l => isLoanOverdue(l)).length,
    };
};

/**
 * Format loan status for display
 */
export const formatLoanStatus = (status) => {
    const statusMap = {
        [LOAN_STATUS.PENDING]: { label: 'Pending', color: 'var(--color-warning)', icon: '⏳' },
        [LOAN_STATUS.ACTIVE]: { label: 'Active', color: 'var(--color-accent-primary)', icon: '💰' },
        [LOAN_STATUS.REPAID]: { label: 'Repaid', color: 'var(--color-success)', icon: '✅' },
        [LOAN_STATUS.OVERDUE]: { label: 'Overdue', color: 'var(--color-error)', icon: '⚠️' },
        [LOAN_STATUS.CANCELLED]: { label: 'Cancelled', color: 'var(--color-text-muted)', icon: '❌' },
    };
    return statusMap[status] || statusMap[LOAN_STATUS.PENDING];
};
