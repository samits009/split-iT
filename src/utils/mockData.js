/**
 * Mock Data for Split-iT Demo
 * All amounts are in Indian Rupees (INR)
 */

export const mockExpenses = [
    {
        id: 1,
        merchant: 'Big Bazaar',
        amount: 7256,
        date: '2026-01-30',
        category: 'Food',
        ipfsCid: 'QmT5NvUtoM5nWFfrQdVrFtvGfKFmG7AHE8P34isapyhCxX',
        settled: false,
        type: 'debit',
        group: 'Roommates',
        splitWith: 3
    },
    {
        id: 2,
        merchant: 'Ola',
        amount: 2034,
        date: '2026-01-29',
        category: 'Transport',
        ipfsCid: 'QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG',
        settled: true,
        type: 'debit',
        group: 'Weekend Trip',
        splitWith: 4
    },
    {
        id: 3,
        merchant: 'Netflix',
        amount: 649,
        date: '2026-01-28',
        category: 'Entertainment',
        ipfsCid: 'QmZTR5bcpQD7cFgTorqxZDYaew1Wqgfbd2ud9QqGPAkK2V',
        settled: false,
        type: 'debit',
        group: 'Family',
        splitWith: 5
    },
    {
        id: 4,
        merchant: 'HP Petrol Pump',
        amount: 4341,
        date: '2026-01-27',
        category: 'Transport',
        ipfsCid: 'QmP8jTG1m9GSDJLCbeWhVSVgEzCPNwXHzqgApJVCpEg4eZ',
        settled: true,
        type: 'debit',
        group: 'Road Trip',
        splitWith: 2
    },
    {
        id: 5,
        merchant: 'DMart',
        amount: 13013,
        date: '2026-01-26',
        category: 'Shopping',
        ipfsCid: 'QmQPeNsJPyVWPFDVHb77w8G42Fvo15z4bG2X8D2GhfbSXc',
        settled: false,
        type: 'debit',
        group: 'Roommates',
        splitWith: 3
    },
    {
        id: 6,
        merchant: 'Swiggy',
        amount: 3175,
        date: '2026-01-25',
        category: 'Food',
        ipfsCid: 'QmNRCQWfgze6AbBCaT1rkrkV5tJ2aP4oTNPb5JZcXYywvE',
        settled: true,
        type: 'debit',
        group: 'Work Lunch',
        splitWith: 4
    },
    {
        id: 7,
        merchant: 'BESCOM',
        amount: 11828,
        date: '2026-01-24',
        category: 'Utilities',
        ipfsCid: 'QmUaoiY9S4H3tMTMVZXJKBZxmPLwpxS8EJE6RGNXxvZcEG',
        settled: false,
        type: 'debit',
        group: 'Roommates',
        splitWith: 3
    },
    {
        id: 8,
        merchant: 'PVR Cinemas',
        amount: 2656,
        date: '2026-01-23',
        category: 'Entertainment',
        ipfsCid: 'QmWHyrPWQnsz1wxHR219ooJDYTvxJPyZuDUPSDpdsAovN5',
        settled: true,
        type: 'debit',
        group: 'Friends',
        splitWith: 2
    }
];

export const mockGroups = [
    {
        id: 1,
        name: 'Roommates',
        emoji: '🏠',
        color: 'rgba(59, 130, 246, 0.2)',
        members: [
            { id: 1, name: 'Rahul Sharma', avatar: null },
            { id: 2, name: 'Priya Patel', avatar: null },
            { id: 3, name: 'Amit Kumar', avatar: null },
            { id: 4, name: 'You', avatar: null }
        ],
        totalExpenses: 12,
        totalAmount: 103377,
        yourBalance: -7076
    },
    {
        id: 2,
        name: 'Weekend Trip',
        emoji: '✈️',
        color: 'rgba(139, 92, 246, 0.2)',
        members: [
            { id: 1, name: 'Sneha Reddy', avatar: null },
            { id: 2, name: 'Vikram Singh', avatar: null },
            { id: 3, name: 'Neha Gupta', avatar: null },
            { id: 4, name: 'Arjun Nair', avatar: null },
            { id: 5, name: 'You', avatar: null }
        ],
        totalExpenses: 8,
        totalAmount: 74036,
        yourBalance: 13010
    },
    {
        id: 3,
        name: 'Work Lunch',
        emoji: '🍕',
        color: 'rgba(249, 115, 22, 0.2)',
        members: [
            { id: 1, name: 'Kiran Rao', avatar: null },
            { id: 2, name: 'Meera Iyer', avatar: null },
            { id: 3, name: 'Rohan Das', avatar: null },
            { id: 4, name: 'Anita Menon', avatar: null },
            { id: 5, name: 'You', avatar: null }
        ],
        totalExpenses: 24,
        totalAmount: 37914,
        yourBalance: 0
    },
    {
        id: 4,
        name: 'Family',
        emoji: '👨‍👩‍👧‍👦',
        color: 'rgba(16, 185, 129, 0.2)',
        members: [
            { id: 1, name: 'Mom', avatar: null },
            { id: 2, name: 'Dad', avatar: null },
            { id: 3, name: 'Sister', avatar: null },
            { id: 4, name: 'Brother', avatar: null },
            { id: 5, name: 'Grandma', avatar: null },
            { id: 6, name: 'You', avatar: null }
        ],
        totalExpenses: 5,
        totalAmount: 26602,
        yourBalance: 15355
    }
];

export const mockUsers = [
    { id: 'you', name: 'You', walletAddress: '0x742d35Cc6634C0532925a3b844Bc9e7595f8bC21', trustScore: 72 },
    { id: 2, name: 'Rahul Sharma', walletAddress: '0x8ba1f109551bD432803012645Ac136ddd64DBA72', trustScore: 85 },
    { id: 3, name: 'Priya Patel', walletAddress: '0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984', trustScore: 68 },
    { id: 4, name: 'Amit Kumar', walletAddress: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2', trustScore: 91 },
    { id: 5, name: 'Sneha Reddy', walletAddress: '0x3fC91A3afd70395Cd496C647d5a6CC9D4B2b7FAD', trustScore: 55 },
    { id: 6, name: 'Vikram Singh', walletAddress: '0xdAC17F958D2ee523a2206206994597C13D831ec7', trustScore: 78 },
];

export const mockSettlements = [
    {
        id: 1,
        from: 'You',
        to: 'Rahul Sharma',
        amount: 3528,
        status: 'pending',
        txHash: null
    },
    {
        id: 2,
        from: 'Priya Patel',
        to: 'You',
        amount: 2386,
        status: 'pending',
        txHash: null
    },
    {
        id: 3,
        from: 'Amit Kumar',
        to: 'You',
        amount: 1245,
        status: 'completed',
        txHash: '0x4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6a7b8c9d0e1f2g3h4'
    }
];

// SOS Peer Liquidity - Mock Loans
export const mockLoans = [
    {
        id: 'loan_1',
        borrowerId: 'you',
        borrowerName: 'You',
        lenderId: 2,
        lenderName: 'Rahul Sharma',
        amount: 2000,
        reason: 'group_expense',
        note: 'Need to cover my share of the dinner bill',
        status: 'active',
        repaymentPeriodDays: 7,
        createdAt: '2026-01-28T10:30:00Z',
        approvedAt: '2026-01-28T11:00:00Z',
        dueDate: '2026-02-04T11:00:00Z',
        repaidAt: null,
    },
    {
        id: 'loan_2',
        borrowerId: 5,
        borrowerName: 'Sneha Reddy',
        lenderId: 'you',
        lenderName: 'You',
        amount: 1500,
        reason: 'food',
        note: 'Groceries this week',
        status: 'pending',
        repaymentPeriodDays: 3,
        createdAt: '2026-01-30T14:00:00Z',
        approvedAt: null,
        dueDate: '2026-02-02T14:00:00Z',
        repaidAt: null,
    },
    {
        id: 'loan_3',
        borrowerId: 'you',
        borrowerName: 'You',
        lenderId: 4,
        lenderName: 'Amit Kumar',
        amount: 5000,
        reason: 'emergency',
        note: '',
        status: 'repaid',
        repaymentPeriodDays: 14,
        createdAt: '2026-01-15T09:00:00Z',
        approvedAt: '2026-01-15T09:30:00Z',
        dueDate: '2026-01-29T09:30:00Z',
        repaidAt: '2026-01-25T16:45:00Z',
    },
];

// Trust Score History for current user
export const mockTrustHistory = [
    {
        id: 1,
        type: 'LOAN_REPAID_EARLY',
        points: 12,
        label: 'Early Loan Repayment',
        description: 'Repaid loan before due date',
        timestamp: '2026-01-25T16:45:00Z',
    },
    {
        id: 2,
        type: 'QUICK_SETTLEMENT',
        points: 5,
        label: 'Quick Settlement',
        description: 'Settled within 24 hours',
        timestamp: '2026-01-24T11:20:00Z',
    },
    {
        id: 3,
        type: 'BILL_VERIFIED',
        points: 3,
        label: 'Bill Verified',
        description: 'Verified expense receipt',
        timestamp: '2026-01-23T15:30:00Z',
    },
    {
        id: 4,
        type: 'LENT_TO_FRIEND',
        points: 5,
        label: 'Helped a Friend',
        description: 'Provided SOS lending',
        timestamp: '2026-01-20T10:00:00Z',
    },
    {
        id: 5,
        type: 'DELAYED_SETTLEMENT',
        points: -5,
        label: 'Delayed Settlement',
        description: 'Settlement took over 7 days',
        timestamp: '2026-01-15T08:00:00Z',
    },
    {
        id: 6,
        type: 'NORMAL_SETTLEMENT',
        points: 2,
        label: 'On-time Settlement',
        description: 'Settled within 3 days',
        timestamp: '2026-01-10T14:30:00Z',
    },
];

// Friends available for lending (derived from groups)
export const mockFriends = [
    { id: 2, name: 'Rahul Sharma', trustScore: 85, group: 'Roommates' },
    { id: 3, name: 'Priya Patel', trustScore: 68, group: 'Roommates' },
    { id: 4, name: 'Amit Kumar', trustScore: 91, group: 'Roommates' },
    { id: 5, name: 'Sneha Reddy', trustScore: 55, group: 'Weekend Trip' },
    { id: 6, name: 'Vikram Singh', trustScore: 78, group: 'Weekend Trip' },
];
