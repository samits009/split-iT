import { useState } from 'react';
import {
  LayoutDashboard,
  Users,
  Receipt,
  Settings,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  Sparkles
} from 'lucide-react';

const Sidebar = ({ activeView, onViewChange }) => {
  const [collapsed, setCollapsed] = useState(false);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'groups', label: 'Groups', icon: Users },
    { id: 'expenses', label: 'Expenses', icon: Receipt },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-icon">
          <Sparkles size={24} />
        </div>
        {!collapsed && (
          <span className="logo-text">
            Split<span className="text-gradient">-iT</span>
          </span>
        )}
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        {menuItems.map((item) => (
          <button
            key={item.id}
            className={`nav-item ${activeView === item.id ? 'active' : ''}`}
            onClick={() => onViewChange(item.id)}
            title={collapsed ? item.label : undefined}
          >
            <item.icon size={20} />
            {!collapsed && <span>{item.label}</span>}
          </button>
        ))}
      </nav>

      {/* Help Section */}
      <div className="sidebar-footer">
        <button className="nav-item" title={collapsed ? 'Help & Support' : undefined}>
          <HelpCircle size={20} />
          {!collapsed && <span>Help & Support</span>}
        </button>
      </div>

      {/* Collapse Toggle */}
      <button
        className="collapse-btn"
        onClick={() => setCollapsed(!collapsed)}
      >
        {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>

      <style>{`
        .sidebar {
          position: fixed;
          left: 0;
          top: 0;
          bottom: 0;
          width: 220px;
          background: var(--color-bg-secondary);
          border-right: 1px solid var(--glass-border);
          display: flex;
          flex-direction: column;
          padding: var(--space-6);
          transition: width var(--transition-base);
          z-index: 50;
        }
        
        .sidebar.collapsed {
          width: 72px;
        }
        
        .sidebar-logo {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          padding: var(--space-2);
          margin-bottom: var(--space-8);
        }
        
        .logo-icon {
          width: 44px;
          height: 44px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--color-accent-gradient);
          border-radius: var(--radius-lg);
          color: white;
          flex-shrink: 0;
        }
        
        .logo-text {
          font-size: var(--text-xl);
          font-weight: 700;
          white-space: nowrap;
        }
        
        .sidebar-nav {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: var(--space-2);
        }
        
        .nav-item {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          padding: var(--space-3) var(--space-4);
          font-size: var(--text-sm);
          font-weight: 500;
          color: var(--color-text-secondary);
          background: transparent;
          border: none;
          border-radius: var(--radius-lg);
          cursor: pointer;
          transition: all var(--transition-fast);
          text-align: left;
          white-space: nowrap;
        }
        
        .nav-item:hover {
          color: var(--color-text-primary);
          background: rgba(255, 255, 255, 0.05);
        }
        
        .nav-item.active {
          color: var(--color-text-primary);
          background: rgba(59, 130, 246, 0.15);
        }
        
        .nav-item.active::before {
          content: '';
          position: absolute;
          left: 0;
          top: 50%;
          transform: translateY(-50%);
          width: 3px;
          height: 24px;
          background: var(--color-accent-gradient);
          border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
        }
        
        .sidebar-footer {
          margin-top: auto;
          padding-top: var(--space-4);
          border-top: 1px solid var(--glass-border);
        }
        
        .collapse-btn {
          position: absolute;
          right: -12px;
          top: 50%;
          transform: translateY(-50%);
          width: 24px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--color-bg-secondary);
          border: 1px solid var(--glass-border);
          border-radius: var(--radius-full);
          color: var(--color-text-muted);
          cursor: pointer;
          transition: all var(--transition-fast);
        }
        
        .collapse-btn:hover {
          color: var(--color-text-primary);
          border-color: var(--color-accent-primary);
        }
        
        .sidebar.collapsed .nav-item {
          justify-content: center;
          padding: var(--space-3);
        }
        
        @media (max-width: 768px) {
          .sidebar {
            transform: translateX(-100%);
          }
          
          .sidebar.mobile-open {
            transform: translateX(0);
          }
        }
      `}</style>
    </aside>
  );
};

export default Sidebar;
