import { useState } from 'react';
import {
    X,
    Check,
    Zap,
    ArrowRight,
    User,
    Wallet,
    AlertCircle,
    ExternalLink,
    Loader
} from 'lucide-react';
import { formatINR } from '../utils/currency';

const SettleUp = ({ isOpen, onClose, expenses, onSettle, walletAddress, onBalanceRefresh }) => {
    const [selectedExpenses, setSelectedExpenses] = useState([]);
    const [step, setStep] = useState('select'); // select, confirm, processing, success, error
    const [txHash, setTxHash] = useState(null);
    const [error, setError] = useState(null);

    const pendingExpenses = expenses.filter(exp => !exp.settled);

    const toggleExpense = (expenseId) => {
        setSelectedExpenses(prev =>
            prev.includes(expenseId)
                ? prev.filter(id => id !== expenseId)
                : [...prev, expenseId]
        );
    };

    const selectAll = () => {
        if (selectedExpenses.length === pendingExpenses.length) {
            setSelectedExpenses([]);
        } else {
            setSelectedExpenses(pendingExpenses.map(e => e.id));
        }
    };

    const totalAmount = pendingExpenses
        .filter(e => selectedExpenses.includes(e.id))
        .reduce((sum, e) => sum + e.amount, 0);

    // Convert INR to ETH (approximate rate for demo - in production use a price feed)
    const inrToEth = (inr) => {
        const ethPriceInInr = 250000; // Approximate ETH price in INR
        return inr / ethPriceInInr;
    };

    const handleSettle = async () => {
        setStep('processing');
        setError(null);
        setTxHash(null);

        // Check if wallet is connected
        if (!window.ethereum) {
            setError('MetaMask is not installed. Please install MetaMask to make payments.');
            setStep('error');
            return;
        }

        if (!walletAddress) {
            setError('Please connect your wallet first to make a settlement.');
            setStep('error');
            return;
        }

        try {
            // Get current account
            const accounts = await window.ethereum.request({ method: 'eth_accounts' });
            if (accounts.length === 0) {
                setError('Please connect your wallet first.');
                setStep('error');
                return;
            }

            const fromAddress = accounts[0];

            // For demo, we'll send a small amount to demonstrate the flow
            // In production, this would integrate with your settlement smart contract
            const ethAmount = inrToEth(totalAmount);
            const weiAmount = Math.floor(ethAmount * 1e18);
            const hexValue = '0x' + weiAmount.toString(16);

            console.log('Settlement details:', {
                totalINR: totalAmount,
                ethAmount: ethAmount.toFixed(6),
                weiAmount,
                hexValue
            });

            // Demo: Send to a demo receive address (in production, this would be the settlement contract)
            // Using a burn address for demo to avoid any real transfers
            const demoReceiveAddress = '0x0000000000000000000000000000000000000001';

            // Request transaction through MetaMask
            const txHash = await window.ethereum.request({
                method: 'eth_sendTransaction',
                params: [{
                    from: fromAddress,
                    to: demoReceiveAddress,
                    value: hexValue,
                    // Gas will be estimated by MetaMask
                }]
            });

            setTxHash(txHash);
            console.log('Transaction submitted:', txHash);

            // Wait for transaction confirmation
            const waitForTx = async () => {
                let receipt = null;
                while (!receipt) {
                    await new Promise(resolve => setTimeout(resolve, 2000));
                    receipt = await window.ethereum.request({
                        method: 'eth_getTransactionReceipt',
                        params: [txHash]
                    });
                }
                return receipt;
            };

            const receipt = await waitForTx();
            console.log('Transaction confirmed:', receipt);

            // Mark expenses as settled
            onSettle(selectedExpenses);

            // Refresh wallet balance
            if (onBalanceRefresh) {
                onBalanceRefresh();
            }

            setStep('success');

            setTimeout(() => {
                handleClose();
            }, 3000);

        } catch (err) {
            console.error('Settlement error:', err);

            if (err.code === 4001) {
                setError('Transaction rejected. You cancelled the transaction in MetaMask.');
            } else if (err.code === -32603) {
                setError('Insufficient funds for transaction and gas.');
            } else {
                setError(err.message || 'Transaction failed. Please try again.');
            }
            setStep('error');
        }
    };

    const handleClose = () => {
        setStep('select');
        setSelectedExpenses([]);
        setTxHash(null);
        setError(null);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={handleClose}>
            <div className="modal-content settle-modal" onClick={e => e.stopPropagation()}>
                {/* Header */}
                <div className="settle-header">
                    <div className="flex items-center gap-3">
                        <div className="settle-icon">
                            <Zap size={20} />
                        </div>
                        <div>
                            <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 600 }}>
                                Settle Up
                            </h2>
                            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>
                                {pendingExpenses.length} pending settlements
                            </p>
                        </div>
                    </div>
                    <button className="btn btn-icon btn-secondary" onClick={handleClose}>
                        <X size={18} />
                    </button>
                </div>

                {/* Content */}
                <div className="settle-content">
                    {step === 'select' && (
                        <>
                            {/* Wallet Status */}
                            <div className={`wallet-status ${walletAddress ? 'connected' : 'disconnected'}`}>
                                <Wallet size={16} />
                                {walletAddress ? (
                                    <span>Wallet: {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}</span>
                                ) : (
                                    <span>Connect wallet to settle</span>
                                )}
                            </div>

                            <div className="select-header">
                                <button
                                    className="btn btn-secondary"
                                    onClick={selectAll}
                                    style={{ fontSize: 'var(--text-sm)' }}
                                >
                                    {selectedExpenses.length === pendingExpenses.length ? 'Deselect All' : 'Select All'}
                                </button>
                                <span style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)' }}>
                                    {selectedExpenses.length} selected
                                </span>
                            </div>

                            <div className="expense-list">
                                {pendingExpenses.length === 0 ? (
                                    <div className="empty-state">
                                        <Check size={48} style={{ color: 'var(--color-success)' }} />
                                        <p>All caught up! No pending settlements.</p>
                                    </div>
                                ) : (
                                    pendingExpenses.map(expense => (
                                        <div
                                            key={expense.id}
                                            className={`expense-item ${selectedExpenses.includes(expense.id) ? 'selected' : ''}`}
                                            onClick={() => toggleExpense(expense.id)}
                                        >
                                            <div className="checkbox">
                                                {selectedExpenses.includes(expense.id) && <Check size={14} />}
                                            </div>
                                            <div className="expense-info">
                                                <p style={{ fontWeight: 500 }}>{expense.merchant}</p>
                                                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>
                                                    {expense.group} • {expense.category}
                                                </p>
                                            </div>
                                            <div style={{ textAlign: 'right' }}>
                                                <p style={{ fontWeight: 600 }}>{formatINR(expense.amount)}</p>
                                                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                                                    {new Date(expense.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                                                </p>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </>
                    )}

                    {step === 'confirm' && (
                        <div className="confirm-state">
                            <div className="confirm-summary">
                                <p style={{ color: 'var(--color-text-muted)', marginBottom: 'var(--space-2)' }}>
                                    Total to settle
                                </p>
                                <p className="confirm-amount">{formatINR(totalAmount)}</p>
                                <p style={{ color: 'var(--color-text-muted)', marginTop: 'var(--space-2)' }}>
                                    ≈ {inrToEth(totalAmount).toFixed(6)} ETH
                                </p>
                                <p style={{ color: 'var(--color-text-muted)', marginTop: 'var(--space-1)', fontSize: 'var(--text-sm)' }}>
                                    {selectedExpenses.length} expense{selectedExpenses.length !== 1 ? 's' : ''}
                                </p>
                            </div>

                            <div className="confirm-flow">
                                <div className="flow-item">
                                    <div className="flow-avatar">
                                        <User size={20} />
                                    </div>
                                    <span>You</span>
                                </div>
                                <ArrowRight size={20} style={{ color: 'var(--color-text-muted)' }} />
                                <div className="flow-item">
                                    <div className="flow-avatar recipient">
                                        <User size={20} />
                                    </div>
                                    <span>Settlement</span>
                                </div>
                            </div>

                            <div className="metamask-notice">
                                <img
                                    src="https://upload.wikimedia.org/wikipedia/commons/3/36/MetaMask_Fox.svg"
                                    alt="MetaMask"
                                    width={24}
                                    height={24}
                                />
                                <span>MetaMask will open to confirm this transaction</span>
                            </div>
                        </div>
                    )}

                    {step === 'processing' && (
                        <div className="processing-state">
                            <div className="processing-spinner">
                                <Loader size={32} className="animate-spin" />
                            </div>
                            <p style={{ marginTop: 'var(--space-4)', fontWeight: 500 }}>
                                Processing Settlement...
                            </p>
                            <p style={{ color: 'var(--color-text-muted)', marginTop: 'var(--space-2)' }}>
                                {txHash ? 'Waiting for blockchain confirmation...' : 'Confirm transaction in MetaMask'}
                            </p>
                            {txHash && (
                                <a
                                    href={`https://etherscan.io/tx/${txHash}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="tx-link"
                                >
                                    View on Etherscan <ExternalLink size={14} />
                                </a>
                            )}
                        </div>
                    )}

                    {step === 'success' && (
                        <div className="success-state">
                            <div className="success-icon">
                                <Check size={32} />
                            </div>
                            <p style={{ marginTop: 'var(--space-4)', fontWeight: 600, fontSize: 'var(--text-lg)' }}>
                                Settlement Complete!
                            </p>
                            <p style={{ color: 'var(--color-text-muted)', marginTop: 'var(--space-2)' }}>
                                {formatINR(totalAmount)} has been transferred
                            </p>
                            {txHash && (
                                <a
                                    href={`https://etherscan.io/tx/${txHash}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="tx-link success"
                                >
                                    View Transaction <ExternalLink size={14} />
                                </a>
                            )}
                        </div>
                    )}

                    {step === 'error' && (
                        <div className="error-state">
                            <div className="error-icon">
                                <AlertCircle size={32} />
                            </div>
                            <p style={{ marginTop: 'var(--space-4)', fontWeight: 600, fontSize: 'var(--text-lg)' }}>
                                Settlement Failed
                            </p>
                            <p style={{ color: 'var(--color-text-muted)', marginTop: 'var(--space-2)', maxWidth: '300px', margin: '0 auto' }}>
                                {error}
                            </p>
                        </div>
                    )}
                </div>

                {/* Footer */}
                {(step === 'select' || step === 'confirm' || step === 'error') && (
                    <div className="settle-footer">
                        {step === 'select' ? (
                            <>
                                <div className="total-display">
                                    <span style={{ color: 'var(--color-text-muted)' }}>Total</span>
                                    <span className="total-amount">{formatINR(totalAmount)}</span>
                                </div>
                                <button
                                    className="btn btn-success"
                                    onClick={() => setStep('confirm')}
                                    disabled={selectedExpenses.length === 0 || !walletAddress}
                                >
                                    <Zap size={18} />
                                    {walletAddress ? 'Continue to Settle' : 'Connect Wallet First'}
                                </button>
                            </>
                        ) : step === 'confirm' ? (
                            <>
                                <button className="btn btn-secondary" onClick={() => setStep('select')}>
                                    Back
                                </button>
                                <button className="btn btn-success" onClick={handleSettle}>
                                    <Zap size={18} />
                                    Confirm Settlement
                                </button>
                            </>
                        ) : step === 'error' ? (
                            <>
                                <button className="btn btn-secondary" onClick={handleClose}>
                                    Cancel
                                </button>
                                <button className="btn btn-primary" onClick={() => setStep('confirm')}>
                                    Try Again
                                </button>
                            </>
                        ) : null}
                    </div>
                )}

                <style>{`
          .settle-modal {
            max-width: 480px;
            padding: 0;
          }
          
          .settle-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: var(--space-6);
            border-bottom: 1px solid var(--glass-border);
          }
          
          .settle-icon {
            width: 44px;
            height: 44px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: linear-gradient(135deg, #10b981 0%, #059669 100%);
            border-radius: var(--radius-lg);
            color: white;
          }
          
          .settle-content {
            padding: var(--space-6);
            max-height: 400px;
            overflow-y: auto;
          }
          
          .settle-footer {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: var(--space-6);
            border-top: 1px solid var(--glass-border);
            background: rgba(0, 0, 0, 0.2);
          }

          .wallet-status {
            display: flex;
            align-items: center;
            gap: var(--space-2);
            padding: var(--space-3);
            border-radius: var(--radius-md);
            font-size: var(--text-sm);
            margin-bottom: var(--space-4);
          }

          .wallet-status.connected {
            background: rgba(16, 185, 129, 0.1);
            color: var(--color-success);
          }

          .wallet-status.disconnected {
            background: rgba(239, 68, 68, 0.1);
            color: var(--color-error);
          }
          
          .select-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: var(--space-4);
          }
          
          .expense-list {
            display: flex;
            flex-direction: column;
            gap: var(--space-2);
          }
          
          .expense-item {
            display: flex;
            align-items: center;
            gap: var(--space-4);
            padding: var(--space-4);
            background: rgba(255, 255, 255, 0.02);
            border: 1px solid var(--glass-border);
            border-radius: var(--radius-lg);
            cursor: pointer;
            transition: all var(--transition-fast);
          }
          
          .expense-item:hover {
            background: rgba(255, 255, 255, 0.05);
          }
          
          .expense-item.selected {
            background: rgba(16, 185, 129, 0.1);
            border-color: var(--color-success);
          }
          
          .checkbox {
            width: 20px;
            height: 20px;
            display: flex;
            align-items: center;
            justify-content: center;
            border: 2px solid var(--glass-border);
            border-radius: var(--radius-sm);
            transition: all var(--transition-fast);
          }
          
          .expense-item.selected .checkbox {
            background: var(--color-success);
            border-color: var(--color-success);
            color: white;
          }
          
          .expense-info {
            flex: 1;
          }
          
          .empty-state {
            text-align: center;
            padding: var(--space-10);
            color: var(--color-text-muted);
          }
          
          .total-display {
            display: flex;
            flex-direction: column;
            gap: var(--space-1);
          }
          
          .total-amount {
            font-size: var(--text-xl);
            font-weight: 700;
          }
          
          .confirm-state {
            text-align: center;
            padding: var(--space-6);
          }
          
          .confirm-summary {
            padding: var(--space-6);
            background: rgba(16, 185, 129, 0.1);
            border-radius: var(--radius-xl);
            margin-bottom: var(--space-6);
          }
          
          .confirm-amount {
            font-size: var(--text-4xl);
            font-weight: 700;
          }
          
          .confirm-flow {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: var(--space-4);
          }
          
          .flow-item {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: var(--space-2);
          }
          
          .flow-avatar {
            width: 48px;
            height: 48px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: rgba(59, 130, 246, 0.15);
            color: var(--color-accent-primary);
            border-radius: var(--radius-full);
          }
          
          .flow-avatar.recipient {
            background: rgba(16, 185, 129, 0.15);
            color: var(--color-success);
          }

          .metamask-notice {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: var(--space-2);
            margin-top: var(--space-6);
            padding: var(--space-3);
            background: rgba(255, 255, 255, 0.05);
            border-radius: var(--radius-md);
            font-size: var(--text-sm);
            color: var(--color-text-secondary);
          }
          
          .processing-state,
          .success-state,
          .error-state {
            text-align: center;
            padding: var(--space-10);
          }
          
          .processing-spinner {
            width: 64px;
            height: 64px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: rgba(59, 130, 246, 0.15);
            border-radius: var(--radius-full);
            margin: 0 auto;
            color: var(--color-accent-primary);
          }

          .animate-spin {
            animation: spin 1s linear infinite;
          }

          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }

          .tx-link {
            display: inline-flex;
            align-items: center;
            gap: var(--space-1);
            margin-top: var(--space-4);
            padding: var(--space-2) var(--space-3);
            background: rgba(59, 130, 246, 0.1);
            color: var(--color-accent-primary);
            border-radius: var(--radius-md);
            font-size: var(--text-sm);
            text-decoration: none;
          }

          .tx-link.success {
            background: rgba(16, 185, 129, 0.1);
            color: var(--color-success);
          }

          .tx-link:hover {
            opacity: 0.8;
          }
          
          .success-icon {
            width: 64px;
            height: 64px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: var(--color-success);
            border-radius: var(--radius-full);
            margin: 0 auto;
            color: white;
          }

          .error-icon {
            width: 64px;
            height: 64px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: rgba(239, 68, 68, 0.15);
            color: var(--color-error);
            border-radius: var(--radius-full);
            margin: 0 auto;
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

export default SettleUp;
