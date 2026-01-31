import { useState, useEffect } from 'react';
import {
    Wallet,
    ChevronDown,
    Copy,
    ExternalLink,
    Check,
    LogOut,
    AlertCircle
} from 'lucide-react';

const WalletConnect = ({ onConnect, isConnected, walletAddress, balance }) => {
    const [showDropdown, setShowDropdown] = useState(false);
    const [copied, setCopied] = useState(false);
    const [isConnecting, setIsConnecting] = useState(false);
    const [error, setError] = useState(null);

    // Listen for account/network changes
    useEffect(() => {
        if (window.ethereum) {
            const handleAccountsChanged = (accounts) => {
                if (accounts.length === 0) {
                    // User disconnected
                    onConnect(null, null);
                } else {
                    // Account changed, refresh balance
                    fetchBalanceAndConnect(accounts[0]);
                }
            };

            const handleChainChanged = () => {
                // Reload on network change
                window.location.reload();
            };

            window.ethereum.on('accountsChanged', handleAccountsChanged);
            window.ethereum.on('chainChanged', handleChainChanged);

            return () => {
                window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
                window.ethereum.removeListener('chainChanged', handleChainChanged);
            };
        }
    }, [onConnect]);

    const fetchBalanceAndConnect = async (address) => {
        try {
            // Get balance in wei
            const balanceWei = await window.ethereum.request({
                method: 'eth_getBalance',
                params: [address, 'latest']
            });

            // Convert wei to ETH
            const balanceEth = parseInt(balanceWei, 16) / 1e18;
            onConnect(address, balanceEth.toFixed(4));
        } catch (err) {
            console.error('Error fetching balance:', err);
            onConnect(address, '0.0000');
        }
    };

    const handleConnect = async () => {
        setError(null);
        setIsConnecting(true);

        if (window.ethereum) {
            try {
                // Request account access
                const accounts = await window.ethereum.request({
                    method: 'eth_requestAccounts'
                });

                if (accounts.length > 0) {
                    await fetchBalanceAndConnect(accounts[0]);
                }
            } catch (err) {
                console.error('Failed to connect wallet:', err);
                if (err.code === 4001) {
                    setError('Connection rejected. Please approve the connection in MetaMask.');
                } else {
                    setError('Failed to connect. Please try again.');
                }
            }
        } else {
            // No MetaMask - show install prompt
            setError('metamask_not_installed');
        }

        setIsConnecting(false);
    };

    const handleDisconnect = () => {
        onConnect(null, null);
        setShowDropdown(false);
    };

    const copyAddress = () => {
        navigator.clipboard.writeText(walletAddress);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const truncateAddress = (address) => {
        if (!address) return '';
        return `${address.slice(0, 6)}...${address.slice(-4)}`;
    };

    const getNetworkName = async () => {
        if (!window.ethereum) return 'Unknown';
        const chainId = await window.ethereum.request({ method: 'eth_chainId' });
        const networks = {
            '0x1': 'Ethereum',
            '0x5': 'Goerli',
            '0xaa36a7': 'Sepolia',
            '0x89': 'Polygon',
            '0x13881': 'Mumbai',
            '0xa': 'Optimism',
            '0xa4b1': 'Arbitrum',
            '0x38': 'BSC',
        };
        return networks[chainId] || 'Unknown Network';
    };

    if (!isConnected) {
        return (
            <div className="wallet-connect-container">
                <button
                    className="btn btn-primary"
                    onClick={handleConnect}
                    disabled={isConnecting}
                >
                    <Wallet size={18} />
                    {isConnecting ? 'Connecting...' : 'Connect Wallet'}
                </button>

                {/* Error/Install Modal */}
                {error && (
                    <>
                        <div className="wallet-error-overlay" onClick={() => setError(null)} />
                        <div className="wallet-error-modal animate-fade-in">
                            {error === 'metamask_not_installed' ? (
                                <>
                                    <div className="error-icon install">
                                        <img
                                            src="https://upload.wikimedia.org/wikipedia/commons/3/36/MetaMask_Fox.svg"
                                            alt="MetaMask"
                                            width={48}
                                            height={48}
                                        />
                                    </div>
                                    <h3>MetaMask Required</h3>
                                    <p>To connect your wallet, you need to install MetaMask browser extension.</p>
                                    <div className="error-actions">
                                        <a
                                            href="https://metamask.io/download/"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="btn btn-primary"
                                        >
                                            <ExternalLink size={16} />
                                            Install MetaMask
                                        </a>
                                        <button
                                            className="btn btn-secondary"
                                            onClick={() => setError(null)}
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="error-icon">
                                        <AlertCircle size={32} />
                                    </div>
                                    <h3>Connection Failed</h3>
                                    <p>{error}</p>
                                    <div className="error-actions">
                                        <button
                                            className="btn btn-primary"
                                            onClick={() => {
                                                setError(null);
                                                handleConnect();
                                            }}
                                        >
                                            Try Again
                                        </button>
                                        <button
                                            className="btn btn-secondary"
                                            onClick={() => setError(null)}
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </>
                )}

                <style>{`
                    .wallet-connect-container {
                        position: relative;
                    }

                    .wallet-error-overlay {
                        position: fixed;
                        inset: 0;
                        background: rgba(0, 0, 0, 0.6);
                        z-index: 999;
                    }

                    .wallet-error-modal {
                        position: fixed;
                        top: 50%;
                        left: 50%;
                        transform: translate(-50%, -50%);
                        background: var(--color-bg-secondary);
                        border: 1px solid var(--glass-border);
                        border-radius: var(--radius-xl);
                        padding: var(--space-8);
                        max-width: 400px;
                        text-align: center;
                        z-index: 1000;
                    }

                    .error-icon {
                        width: 64px;
                        height: 64px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        background: rgba(239, 68, 68, 0.1);
                        color: var(--color-error);
                        border-radius: var(--radius-full);
                        margin: 0 auto var(--space-4);
                    }

                    .error-icon.install {
                        background: rgba(59, 130, 246, 0.1);
                    }

                    .wallet-error-modal h3 {
                        font-size: var(--text-xl);
                        font-weight: 600;
                        margin-bottom: var(--space-2);
                    }

                    .wallet-error-modal p {
                        color: var(--color-text-secondary);
                        font-size: var(--text-sm);
                        margin-bottom: var(--space-6);
                    }

                    .error-actions {
                        display: flex;
                        gap: var(--space-3);
                        justify-content: center;
                    }
                `}</style>
            </div>
        );
    }

    return (
        <div style={{ position: 'relative' }}>
            <button
                className="btn btn-secondary wallet-btn"
                onClick={() => setShowDropdown(!showDropdown)}
            >
                <div className="wallet-indicator" />
                <span className="wallet-address">{truncateAddress(walletAddress)}</span>
                <ChevronDown size={16} style={{
                    transition: 'transform 0.2s',
                    transform: showDropdown ? 'rotate(180deg)' : 'rotate(0)'
                }} />
            </button>

            {showDropdown && (
                <>
                    <div
                        className="dropdown-overlay"
                        onClick={() => setShowDropdown(false)}
                    />
                    <div className="wallet-dropdown animate-fade-in">
                        <div className="dropdown-header">
                            <div className="flex items-center gap-2">
                                <div className="wallet-indicator-lg" />
                                <div>
                                    <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                                        Connected
                                    </p>
                                    <p className="wallet-address" style={{ fontSize: 'var(--text-sm)' }}>
                                        {truncateAddress(walletAddress)}
                                    </p>
                                </div>
                            </div>
                            <button
                                className="btn btn-icon btn-secondary"
                                onClick={copyAddress}
                                title="Copy address"
                            >
                                {copied ? <Check size={16} /> : <Copy size={16} />}
                            </button>
                        </div>

                        <div className="dropdown-balance">
                            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                                Balance
                            </p>
                            <p className="wallet-balance" style={{ fontSize: 'var(--text-xl)' }}>
                                {balance} <span style={{ color: 'var(--color-text-muted)' }}>ETH</span>
                            </p>
                        </div>

                        <div className="dropdown-actions">
                            <a
                                href={`https://etherscan.io/address/${walletAddress}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="dropdown-action"
                            >
                                <ExternalLink size={16} />
                                View on Etherscan
                            </a>
                            <button
                                className="dropdown-action"
                                onClick={handleDisconnect}
                            >
                                <LogOut size={16} />
                                Disconnect
                            </button>
                        </div>
                    </div>
                </>
            )}

            <style>{`
                .wallet-btn {
                    gap: var(--space-3);
                }

                .wallet-indicator {
                    width: 8px;
                    height: 8px;
                    border-radius: 50%;
                    background: var(--color-success);
                    box-shadow: 0 0 8px var(--color-success);
                }

                .wallet-indicator-lg {
                    width: 12px;
                    height: 12px;
                    border-radius: 50%;
                    background: var(--color-success);
                    box-shadow: 0 0 12px var(--color-success);
                }

                .dropdown-overlay {
                    position: fixed;
                    inset: 0;
                    z-index: 99;
                }

                .wallet-dropdown {
                    position: absolute;
                    top: calc(100% + var(--space-2));
                    right: 0;
                    width: 280px;
                    background: var(--color-bg-secondary);
                    border: 1px solid var(--glass-border);
                    border-radius: var(--radius-xl);
                    box-shadow: var(--shadow-xl);
                    overflow: hidden;
                    z-index: 100;
                }

                .dropdown-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: var(--space-4);
                    border-bottom: 1px solid var(--glass-border);
                }

                .dropdown-balance {
                    padding: var(--space-4);
                    background: rgba(0, 0, 0, 0.2);
                }

                .dropdown-actions {
                    padding: var(--space-2);
                }

                .dropdown-action {
                    display: flex;
                    align-items: center;
                    gap: var(--space-3);
                    width: 100%;
                    padding: var(--space-3) var(--space-4);
                    font-size: var(--text-sm);
                    color: var(--color-text-secondary);
                    background: transparent;
                    border: none;
                    border-radius: var(--radius-md);
                    cursor: pointer;
                    text-decoration: none;
                    transition: all var(--transition-fast);
                }

                .dropdown-action:hover {
                    background: rgba(255, 255, 255, 0.05);
                    color: var(--color-text-primary);
                }
            `}</style>
        </div>
    );
};

export default WalletConnect;
