import { useState } from 'react';
import { Bell, Search, Menu, User, LogOut, Settings, ChevronDown } from 'lucide-react';
import WalletConnect from './WalletConnect';

const Header = ({ walletAddress, walletBalance, onWalletConnect, onMenuClick, currentUser, onLogout }) => {
  const [showUserMenu, setShowUserMenu] = useState(false);

  return (
    <header className="header">
      <div className="header-left">
        <button className="btn btn-icon btn-secondary mobile-menu" onClick={onMenuClick}>
          <Menu size={20} />
        </button>
        <div className="search-container">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            className="input search-input"
            placeholder="Search expenses, groups..."
          />
        </div>
      </div>

      <div className="header-right">
        <button className="btn btn-icon btn-secondary notification-btn">
          <Bell size={18} />
          <span className="notification-dot" />
        </button>

        <WalletConnect
          isConnected={!!walletAddress}
          walletAddress={walletAddress}
          balance={walletBalance}
          onConnect={onWalletConnect}
        />

        {/* User Profile Menu */}
        <div className="user-menu-container">
          <button
            className="user-menu-trigger"
            onClick={() => setShowUserMenu(!showUserMenu)}
          >
            <div className="user-avatar">
              {currentUser?.name?.charAt(0) || 'U'}
            </div>
            <span className="user-name">{currentUser?.name || 'User'}</span>
            <ChevronDown size={14} className={`chevron ${showUserMenu ? 'rotated' : ''}`} />
          </button>

          {showUserMenu && (
            <div className="user-dropdown">
              <div className="dropdown-header">
                <div className="user-avatar-large">
                  {currentUser?.name?.charAt(0) || 'U'}
                </div>
                <div className="user-info">
                  <span className="user-name-large">{currentUser?.name || 'User'}</span>
                  <span className="user-email">{currentUser?.email || ''}</span>
                </div>
              </div>
              <div className="dropdown-divider" />
              <button className="dropdown-item">
                <User size={16} />
                My Profile
              </button>
              <button className="dropdown-item">
                <Settings size={16} />
                Account Settings
              </button>
              <div className="dropdown-divider" />
              <button className="dropdown-item logout" onClick={onLogout}>
                <LogOut size={16} />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .header {
          position: fixed;
          top: 0;
          left: 220px;
          right: 0;
          height: 72px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 var(--space-8);
          background: rgba(3, 7, 18, 0.8);
          backdrop-filter: blur(16px);
          border-bottom: 1px solid var(--glass-border);
          z-index: 40;
          transition: left var(--transition-base);
        }
        
        .header-left {
          display: flex;
          align-items: center;
          gap: var(--space-4);
        }
        
        .header-right {
          display: flex;
          align-items: center;
          gap: var(--space-4);
        }
        
        .mobile-menu {
          display: none;
        }
        
        .search-container {
          position: relative;
        }
        
        .search-icon {
          position: absolute;
          left: var(--space-4);
          top: 50%;
          transform: translateY(-50%);
          color: var(--color-text-muted);
          pointer-events: none;
        }
        
        .search-input {
          width: 320px;
          padding-left: 44px;
          background: rgba(255, 255, 255, 0.03);
        }
        
        .notification-btn {
          position: relative;
        }
        
        .notification-dot {
          position: absolute;
          top: 8px;
          right: 8px;
          width: 8px;
          height: 8px;
          background: var(--color-error);
          border-radius: 50%;
          border: 2px solid var(--color-bg-primary);
        }
        
        /* User Menu */
        .user-menu-container {
          position: relative;
        }
        
        .user-menu-trigger {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          padding: var(--space-2) var(--space-3);
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--glass-border);
          border-radius: var(--radius-full);
          color: var(--color-text-primary);
          cursor: pointer;
          transition: all var(--transition-fast);
        }
        
        .user-menu-trigger:hover {
          background: rgba(255, 255, 255, 0.08);
        }
        
        .user-avatar {
          width: 28px;
          height: 28px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--color-accent-gradient);
          border-radius: var(--radius-full);
          font-size: var(--text-sm);
          font-weight: 600;
          color: white;
        }
        
        .user-name {
          font-size: var(--text-sm);
          font-weight: 500;
          max-width: 120px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        
        .chevron {
          transition: transform var(--transition-fast);
          color: var(--color-text-muted);
        }
        
        .chevron.rotated {
          transform: rotate(180deg);
        }
        
        .user-dropdown {
          position: absolute;
          top: calc(100% + 8px);
          right: 0;
          width: 240px;
          background: var(--color-bg-secondary);
          border: 1px solid var(--glass-border);
          border-radius: var(--radius-xl);
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
          overflow: hidden;
          z-index: 100;
          animation: fadeIn 0.15s ease;
        }
        
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .dropdown-header {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          padding: var(--space-4);
        }
        
        .user-avatar-large {
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--color-accent-gradient);
          border-radius: var(--radius-full);
          font-size: var(--text-lg);
          font-weight: 600;
          color: white;
        }
        
        .user-info {
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }
        
        .user-name-large {
          font-size: var(--text-sm);
          font-weight: 600;
        }
        
        .user-email {
          font-size: var(--text-xs);
          color: var(--color-text-muted);
          overflow: hidden;
          text-overflow: ellipsis;
        }
        
        .dropdown-divider {
          height: 1px;
          background: var(--glass-border);
          margin: var(--space-2) 0;
        }
        
        .dropdown-item {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          width: 100%;
          padding: var(--space-3) var(--space-4);
          background: none;
          border: none;
          color: var(--color-text-secondary);
          font-size: var(--text-sm);
          cursor: pointer;
          transition: all var(--transition-fast);
        }
        
        .dropdown-item:hover {
          background: rgba(255, 255, 255, 0.05);
          color: var(--color-text-primary);
        }
        
        .dropdown-item.logout {
          color: var(--color-error);
        }
        
        .dropdown-item.logout:hover {
          background: rgba(239, 68, 68, 0.1);
        }
        
        @media (max-width: 1024px) {
          .header {
            left: 72px;
          }
          
          .user-name {
            display: none;
          }
        }
        
        @media (max-width: 768px) {
          .header {
            left: 0;
            padding: 0 var(--space-4);
          }
          
          .mobile-menu {
            display: flex;
          }
          
          .search-container {
            display: none;
          }
        }
      `}</style>
    </header>
  );
};

export default Header;

