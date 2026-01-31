import { useState, useEffect } from 'react';
import {
    X,
    Plus,
    Trash2,
    Save,
    Users,
    Receipt,
    IndianRupee
} from 'lucide-react';
import { formatINR, CURRENCY_SYMBOL } from '../utils/currency';

// Emoji options for groups
const EMOJI_OPTIONS = ['🏠', '✈️', '🍕', '👨‍👩‍👧‍👦', '💼', '🎉', '🏖️', '🎮', '🍿', '🚗', '🛒', '💪'];

// Color options for groups
const COLOR_OPTIONS = [
    'rgba(59, 130, 246, 0.2)',   // Blue
    'rgba(139, 92, 246, 0.2)',   // Purple
    'rgba(249, 115, 22, 0.2)',   // Orange
    'rgba(16, 185, 129, 0.2)',   // Green
    'rgba(236, 72, 153, 0.2)',   // Pink
    'rgba(234, 179, 8, 0.2)',    // Yellow
    'rgba(239, 68, 68, 0.2)',    // Red
    'rgba(20, 184, 166, 0.2)',   // Teal
];

// Category options for expenses
const CATEGORY_OPTIONS = ['Food', 'Transport', 'Entertainment', 'Shopping', 'Utilities', 'Other'];

const GroupModal = ({ isOpen, onClose, onSave, editGroup = null }) => {
    const [name, setName] = useState('');
    const [emoji, setEmoji] = useState('🏠');
    const [color, setColor] = useState(COLOR_OPTIONS[0]);
    const [members, setMembers] = useState([{ id: Date.now(), name: 'You' }]);
    const [newMemberName, setNewMemberName] = useState('');

    // Expense state
    const [expenses, setExpenses] = useState([]);
    const [newExpense, setNewExpense] = useState({
        description: '',
        amount: '',
        category: 'Other',
        paidBy: 'You'
    });

    const isEditMode = editGroup !== null;

    // Calculate total bills
    const totalBills = expenses.reduce((sum, exp) => sum + (parseFloat(exp.amount) || 0), 0);

    useEffect(() => {
        if (editGroup) {
            setName(editGroup.name);
            setEmoji(editGroup.emoji || '🏠');
            setColor(editGroup.color || COLOR_OPTIONS[0]);
            // Normalize members to object format
            const normalizedMembers = (editGroup.members || []).map((member, idx) => {
                if (typeof member === 'string') {
                    return { id: Date.now() + idx, name: member };
                }
                return member;
            });
            setMembers(normalizedMembers.length > 0 ? normalizedMembers : [{ id: Date.now(), name: 'You' }]);
            setExpenses(editGroup.expenses || []);
        } else {
            // Reset form for new group
            setName('');
            setEmoji('🏠');
            setColor(COLOR_OPTIONS[0]);
            setMembers([{ id: Date.now(), name: 'You' }]);
            setExpenses([]);
        }
    }, [editGroup, isOpen]);

    const handleAddMember = () => {
        if (newMemberName.trim()) {
            setMembers(prev => [...prev, { id: Date.now(), name: newMemberName.trim() }]);
            setNewMemberName('');
        }
    };

    const handleRemoveMember = (memberId) => {
        setMembers(prev => prev.filter(m => m.id !== memberId));
    };

    const handleAddExpense = () => {
        if (newExpense.description.trim() && newExpense.amount) {
            setExpenses(prev => [...prev, {
                id: Date.now(),
                description: newExpense.description.trim(),
                amount: parseFloat(newExpense.amount),
                category: newExpense.category,
                paidBy: newExpense.paidBy,
                date: new Date().toISOString().split('T')[0]
            }]);
            setNewExpense({
                description: '',
                amount: '',
                category: 'Other',
                paidBy: 'You'
            });
        }
    };

    const handleRemoveExpense = (expenseId) => {
        setExpenses(prev => prev.filter(e => e.id !== expenseId));
    };

    const handleKeyPress = (e, action) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            action();
        }
    };

    const handleSubmit = () => {
        if (!name.trim()) return;

        const groupData = {
            id: editGroup?.id || Date.now(),
            name: name.trim(),
            emoji,
            color,
            members,
            expenses,
            totalExpenses: expenses.length,
            totalAmount: totalBills,
            yourBalance: editGroup?.yourBalance || 0
        };

        onSave(groupData);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content group-modal" onClick={e => e.stopPropagation()}>
                {/* Header */}
                <div className="modal-header">
                    <div className="flex items-center gap-3">
                        <div className="modal-icon">
                            <Users size={20} />
                        </div>
                        <div>
                            <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 600 }}>
                                {isEditMode ? 'Edit Group' : 'Create New Group'}
                            </h2>
                            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>
                                {isEditMode ? 'Update group details' : 'Set up a new expense group'}
                            </p>
                        </div>
                    </div>
                    <button className="btn btn-icon btn-secondary" onClick={onClose}>
                        <X size={18} />
                    </button>
                </div>

                {/* Content */}
                <div className="modal-body">
                    {/* Group Name */}
                    <div className="field-group">
                        <label>Group Name</label>
                        <input
                            type="text"
                            className="input"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g., Roommates, Trip to Goa"
                            autoFocus
                        />
                    </div>

                    {/* Emoji & Color Row */}
                    <div className="field-row">
                        {/* Emoji Selection */}
                        <div className="field-group" style={{ flex: 1 }}>
                            <label>Icon</label>
                            <div className="emoji-grid">
                                {EMOJI_OPTIONS.map(e => (
                                    <button
                                        key={e}
                                        type="button"
                                        className={`emoji-option ${emoji === e ? 'selected' : ''}`}
                                        onClick={() => setEmoji(e)}
                                    >
                                        {e}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Color Selection */}
                        <div className="field-group">
                            <label>Color</label>
                            <div className="color-grid">
                                {COLOR_OPTIONS.map(c => (
                                    <button
                                        key={c}
                                        type="button"
                                        className={`color-option ${color === c ? 'selected' : ''}`}
                                        style={{ background: c }}
                                        onClick={() => setColor(c)}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Members */}
                    <div className="field-group">
                        <label>Members ({members.length})</label>
                        <div className="members-list">
                            {members.map(member => (
                                <div key={member.id} className="member-item">
                                    <div className="member-avatar-small">
                                        {member.name.charAt(0)}
                                    </div>
                                    <span>{member.name}</span>
                                    {member.name !== 'You' && (
                                        <button
                                            type="button"
                                            className="btn btn-icon btn-ghost"
                                            onClick={() => handleRemoveMember(member.id)}
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>

                        {/* Add Member Input */}
                        <div className="add-member-row">
                            <input
                                type="text"
                                className="input"
                                value={newMemberName}
                                onChange={(e) => setNewMemberName(e.target.value)}
                                onKeyPress={(e) => handleKeyPress(e, handleAddMember)}
                                placeholder="Add member name"
                            />
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={handleAddMember}
                                disabled={!newMemberName.trim()}
                            >
                                <Plus size={16} />
                                Add
                            </button>
                        </div>
                    </div>

                    {/* Expenses Section */}
                    <div className="field-group expenses-section">
                        <div className="section-header">
                            <label>
                                <Receipt size={16} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                                Expenses ({expenses.length})
                            </label>
                            <div className="total-bills">
                                <span>Total Bills:</span>
                                <strong>{formatINR(totalBills)}</strong>
                            </div>
                        </div>

                        {/* Existing Expenses */}
                        {expenses.length > 0 && (
                            <div className="expenses-list">
                                {expenses.map(expense => (
                                    <div key={expense.id} className="expense-item">
                                        <div className="expense-info">
                                            <span className="expense-desc">{expense.description}</span>
                                            <span className="expense-meta">
                                                {expense.category} • Paid by {expense.paidBy}
                                            </span>
                                        </div>
                                        <div className="expense-amount">
                                            {formatINR(expense.amount)}
                                        </div>
                                        <button
                                            type="button"
                                            className="btn btn-icon btn-ghost"
                                            onClick={() => handleRemoveExpense(expense.id)}
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Add Expense Form */}
                        <div className="add-expense-form">
                            <div className="expense-form-row">
                                <input
                                    type="text"
                                    className="input"
                                    value={newExpense.description}
                                    onChange={(e) => setNewExpense(prev => ({ ...prev, description: e.target.value }))}
                                    placeholder="Expense description"
                                    style={{ flex: 2 }}
                                />
                                <div className="amount-input-wrapper">
                                    <span className="currency-symbol">{CURRENCY_SYMBOL}</span>
                                    <input
                                        type="number"
                                        className="input amount-input"
                                        value={newExpense.amount}
                                        onChange={(e) => setNewExpense(prev => ({ ...prev, amount: e.target.value }))}
                                        placeholder="Amount"
                                        min="0"
                                        step="0.01"
                                    />
                                </div>
                            </div>
                            <div className="expense-form-row">
                                <select
                                    className="input select"
                                    value={newExpense.category}
                                    onChange={(e) => setNewExpense(prev => ({ ...prev, category: e.target.value }))}
                                >
                                    {CATEGORY_OPTIONS.map(cat => (
                                        <option key={cat} value={cat}>{cat}</option>
                                    ))}
                                </select>
                                <select
                                    className="input select"
                                    value={newExpense.paidBy}
                                    onChange={(e) => setNewExpense(prev => ({ ...prev, paidBy: e.target.value }))}
                                >
                                    {members.map(member => (
                                        <option key={member.id} value={member.name}>{member.name}</option>
                                    ))}
                                </select>
                                <button
                                    type="button"
                                    className="btn btn-secondary add-expense-btn"
                                    onClick={handleAddExpense}
                                    disabled={!newExpense.description.trim() || !newExpense.amount}
                                >
                                    <Plus size={16} />
                                    Add Expense
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="modal-footer">
                    <button className="btn btn-secondary" onClick={onClose}>
                        Cancel
                    </button>
                    <button
                        className="btn btn-primary"
                        onClick={handleSubmit}
                        disabled={!name.trim() || members.length === 0}
                    >
                        <Save size={18} />
                        {isEditMode ? 'Save Changes' : 'Create Group'}
                    </button>
                </div>

                <style>{`
                    .group-modal {
                        max-width: 600px;
                        padding: 0;
                    }

                    .modal-header {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        padding: var(--space-6);
                        border-bottom: 1px solid var(--glass-border);
                    }

                    .modal-icon {
                        width: 44px;
                        height: 44px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        background: var(--color-accent-gradient);
                        border-radius: var(--radius-lg);
                        color: white;
                    }

                    .modal-body {
                        padding: var(--space-6);
                        display: flex;
                        flex-direction: column;
                        gap: var(--space-5);
                        max-height: 65vh;
                        overflow-y: auto;
                    }

                    .modal-footer {
                        display: flex;
                        justify-content: flex-end;
                        gap: var(--space-3);
                        padding: var(--space-6);
                        border-top: 1px solid var(--glass-border);
                        background: rgba(0, 0, 0, 0.2);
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

                    .field-row {
                        display: flex;
                        gap: var(--space-4);
                    }

                    .emoji-grid {
                        display: flex;
                        flex-wrap: wrap;
                        gap: var(--space-2);
                    }

                    .emoji-option {
                        width: 36px;
                        height: 36px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        font-size: var(--text-lg);
                        background: rgba(255, 255, 255, 0.05);
                        border: 2px solid var(--glass-border);
                        border-radius: var(--radius-lg);
                        cursor: pointer;
                        transition: all var(--transition-fast);
                    }

                    .emoji-option:hover {
                        background: rgba(255, 255, 255, 0.1);
                        border-color: var(--color-accent-primary);
                    }

                    .emoji-option.selected {
                        background: rgba(59, 130, 246, 0.2);
                        border-color: var(--color-accent-primary);
                    }

                    .color-grid {
                        display: flex;
                        flex-wrap: wrap;
                        gap: var(--space-2);
                    }

                    .color-option {
                        width: 32px;
                        height: 32px;
                        border: 2px solid transparent;
                        border-radius: var(--radius-full);
                        cursor: pointer;
                        transition: all var(--transition-fast);
                    }

                    .color-option:hover {
                        transform: scale(1.1);
                    }

                    .color-option.selected {
                        border-color: white;
                        box-shadow: 0 0 0 2px var(--color-accent-primary);
                    }

                    .members-list {
                        display: flex;
                        flex-wrap: wrap;
                        gap: var(--space-2);
                        margin-bottom: var(--space-3);
                    }

                    .member-item {
                        display: flex;
                        align-items: center;
                        gap: var(--space-2);
                        padding: var(--space-2) var(--space-3);
                        background: rgba(255, 255, 255, 0.02);
                        border: 1px solid var(--glass-border);
                        border-radius: var(--radius-full);
                    }

                    .member-item span {
                        font-size: var(--text-sm);
                    }

                    .member-avatar-small {
                        width: 24px;
                        height: 24px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        background: var(--color-accent-primary);
                        color: white;
                        border-radius: var(--radius-full);
                        font-size: var(--text-xs);
                        font-weight: 600;
                    }

                    .add-member-row {
                        display: flex;
                        gap: var(--space-2);
                    }

                    .add-member-row .input {
                        flex: 1;
                    }

                    /* Expenses Section */
                    .expenses-section {
                        background: rgba(255, 255, 255, 0.02);
                        border: 1px solid var(--glass-border);
                        border-radius: var(--radius-lg);
                        padding: var(--space-4);
                    }

                    .section-header {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        margin-bottom: var(--space-3);
                    }

                    .total-bills {
                        display: flex;
                        align-items: center;
                        gap: var(--space-2);
                        padding: var(--space-2) var(--space-3);
                        background: rgba(16, 185, 129, 0.1);
                        border-radius: var(--radius-full);
                    }

                    .total-bills span {
                        font-size: var(--text-sm);
                        color: var(--color-text-muted);
                    }

                    .total-bills strong {
                        font-size: var(--text-base);
                        color: var(--color-success);
                    }

                    .expenses-list {
                        display: flex;
                        flex-direction: column;
                        gap: var(--space-2);
                        margin-bottom: var(--space-3);
                        max-height: 150px;
                        overflow-y: auto;
                    }

                    .expense-item {
                        display: flex;
                        align-items: center;
                        gap: var(--space-3);
                        padding: var(--space-3);
                        background: rgba(255, 255, 255, 0.03);
                        border-radius: var(--radius-md);
                    }

                    .expense-info {
                        flex: 1;
                        display: flex;
                        flex-direction: column;
                        gap: 2px;
                    }

                    .expense-desc {
                        font-size: var(--text-sm);
                        font-weight: 500;
                    }

                    .expense-meta {
                        font-size: var(--text-xs);
                        color: var(--color-text-muted);
                    }

                    .expense-amount {
                        font-size: var(--text-sm);
                        font-weight: 600;
                        color: var(--color-accent-primary);
                    }

                    .add-expense-form {
                        display: flex;
                        flex-direction: column;
                        gap: var(--space-2);
                        padding-top: var(--space-3);
                        border-top: 1px solid var(--glass-border);
                    }

                    .expense-form-row {
                        display: flex;
                        gap: var(--space-2);
                    }

                    .amount-input-wrapper {
                        position: relative;
                        flex: 1;
                    }

                    .currency-symbol {
                        position: absolute;
                        left: 12px;
                        top: 50%;
                        transform: translateY(-50%);
                        color: var(--color-text-muted);
                        font-size: var(--text-sm);
                    }

                    .amount-input {
                        padding-left: 28px !important;
                    }

                    .select {
                        flex: 1;
                        background: var(--color-bg-tertiary);
                        cursor: pointer;
                    }

                    .add-expense-btn {
                        white-space: nowrap;
                    }

                    .btn-ghost {
                        background: transparent;
                        border: none;
                        color: var(--color-text-muted);
                        padding: var(--space-1);
                    }

                    .btn-ghost:hover {
                        color: var(--color-error);
                        background: rgba(239, 68, 68, 0.1);
                    }

                    button:disabled {
                        opacity: 0.5;
                        cursor: not-allowed;
                    }
                `}</style>
            </div>
        </div>
    );
};

export default GroupModal;
