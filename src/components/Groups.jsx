import { useState } from 'react';
import {
  Users,
  Plus,
  UserPlus,
  MoreVertical,
  ChevronRight,
  Wallet,
  Receipt,
  Edit2,
  Trash2
} from 'lucide-react';
import { formatINR } from '../utils/currency';
import GroupModal from './GroupModal';

const Groups = ({ groups = [], onAddGroup, onUpdateGroup, onDeleteGroup }) => {
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState(null);
  const [menuOpenId, setMenuOpenId] = useState(null);

  const handleCreateGroup = () => {
    setEditingGroup(null);
    setIsModalOpen(true);
  };

  const handleEditGroup = (group, e) => {
    e.stopPropagation();
    setMenuOpenId(null);
    setEditingGroup(group);
    setIsModalOpen(true);
  };

  const handleDeleteGroup = (groupId, e) => {
    e.stopPropagation();
    setMenuOpenId(null);
    if (window.confirm('Are you sure you want to delete this group?')) {
      if (onDeleteGroup) {
        onDeleteGroup(groupId);
      }
    }
  };

  const handleSaveGroup = (groupData) => {
    if (editingGroup) {
      // Update existing group
      if (onUpdateGroup) {
        onUpdateGroup(groupData);
      }
    } else {
      // Add new group
      if (onAddGroup) {
        onAddGroup(groupData);
      }
    }
    setIsModalOpen(false);
    setEditingGroup(null);
  };

  const toggleMenu = (groupId, e) => {
    e.stopPropagation();
    setMenuOpenId(menuOpenId === groupId ? null : groupId);
  };

  // Close menu when clicking outside
  const handlePageClick = () => {
    setMenuOpenId(null);
  };

  return (
    <div className="groups-page" onClick={handlePageClick}>
      <div className="groups-header animate-fade-in">
        <div>
          <h1 style={{ fontSize: 'var(--text-3xl)', fontWeight: 700, marginBottom: 'var(--space-2)' }}>
            Your Groups
          </h1>
          <p style={{ color: 'var(--color-text-secondary)' }}>
            Manage shared expenses with friends and family
          </p>
        </div>
        <button className="btn btn-primary" onClick={handleCreateGroup}>
          <Plus size={18} />
          Create Group
        </button>
      </div>

      <div className="groups-grid">
        {groups.map((group, index) => (
          <div
            key={group.id}
            className="group-card card animate-fade-in"
            style={{ animationDelay: `${index * 100}ms` }}
            onClick={() => setSelectedGroup(group)}
          >
            <div className="group-header">
              <div className="group-avatar" style={{ background: group.color }}>
                {group.emoji || group.name.charAt(0)}
              </div>
              <div style={{ flex: 1 }}>
                <h3 style={{ fontSize: 'var(--text-lg)', fontWeight: 600 }}>
                  {group.name}
                </h3>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>
                  {group.members.length} members
                </p>
              </div>
              <div className="dropdown-container">
                <button
                  className="btn btn-icon btn-secondary"
                  onClick={(e) => toggleMenu(group.id, e)}
                >
                  <MoreVertical size={18} />
                </button>
                {menuOpenId === group.id && (
                  <div className="dropdown-menu" onClick={e => e.stopPropagation()}>
                    <button
                      className="dropdown-item"
                      onClick={(e) => handleEditGroup(group, e)}
                    >
                      <Edit2 size={14} />
                      Edit Group
                    </button>
                    <button
                      className="dropdown-item danger"
                      onClick={(e) => handleDeleteGroup(group.id, e)}
                    >
                      <Trash2 size={14} />
                      Delete Group
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="group-members">
              {group.members.slice(0, 4).map((member, i) => {
                // Handle both string and object member formats
                const memberName = typeof member === 'string' ? member : member.name;
                const memberAvatar = typeof member === 'object' ? member.avatar : null;
                const memberKey = typeof member === 'object' ? member.id : `${memberName}-${i}`;

                return (
                  <div
                    key={memberKey}
                    className="member-avatar"
                    style={{
                      zIndex: group.members.length - i,
                      marginLeft: i > 0 ? '-8px' : 0
                    }}
                    title={memberName}
                  >
                    {memberAvatar ? (
                      <img src={memberAvatar} alt={memberName} />
                    ) : (
                      memberName.charAt(0).toUpperCase()
                    )}
                  </div>
                );
              })}
              {group.members.length > 4 && (
                <div className="member-avatar more">
                  +{group.members.length - 4}
                </div>
              )}
            </div>

            <div className="group-stats">
              <div className="stat">
                <Receipt size={16} />
                <span>{group.totalExpenses} expenses</span>
              </div>
              <div className="stat">
                <Wallet size={16} />
                <span>{formatINR(group.totalAmount)}</span>
              </div>
            </div>

            <div className="group-balance">
              {group.yourBalance > 0 ? (
                <div className="balance positive">
                  <span>You are owed</span>
                  <strong>{formatINR(Math.abs(group.yourBalance))}</strong>
                </div>
              ) : group.yourBalance < 0 ? (
                <div className="balance negative">
                  <span>You owe</span>
                  <strong>{formatINR(Math.abs(group.yourBalance))}</strong>
                </div>
              ) : (
                <div className="balance settled">
                  <span>All settled up!</span>
                </div>
              )}
              <ChevronRight size={18} style={{ color: 'var(--color-text-muted)' }} />
            </div>
          </div>
        ))}

        {/* Create New Group Card */}
        <div
          className="group-card card create-group animate-fade-in"
          style={{ animationDelay: `${groups.length * 100}ms` }}
          onClick={handleCreateGroup}
        >
          <div className="create-content">
            <div className="create-icon">
              <UserPlus size={32} />
            </div>
            <h3 style={{ marginTop: 'var(--space-4)', marginBottom: 'var(--space-2)' }}>
              Create New Group
            </h3>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)', textAlign: 'center' }}>
              Start tracking shared expenses with a new group
            </p>
          </div>
        </div>
      </div>

      {/* Group Modal */}
      <GroupModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingGroup(null);
        }}
        onSave={handleSaveGroup}
        editGroup={editingGroup}
      />

      <style>{`
                .groups-page {
                    padding: var(--space-8);
                    max-width: 1400px;
                    margin: 0 auto;
                }

                .groups-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: var(--space-8);
                    flex-wrap: wrap;
                    gap: var(--space-4);
                }

                .groups-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
                    gap: var(--space-6);
                }

                .group-card {
                    cursor: pointer;
                    transition: all var(--transition-base);
                }

                .group-card:hover {
                    transform: translateY(-4px);
                }

                .group-header {
                    display: flex;
                    align-items: center;
                    gap: var(--space-4);
                    margin-bottom: var(--space-4);
                }

                .group-avatar {
                    width: 48px;
                    height: 48px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: var(--text-xl);
                    border-radius: var(--radius-lg);
                }

                .dropdown-container {
                    position: relative;
                }

                .dropdown-menu {
                    position: absolute;
                    top: 100%;
                    right: 0;
                    margin-top: var(--space-1);
                    background: var(--color-bg-secondary);
                    border: 1px solid var(--glass-border);
                    border-radius: var(--radius-lg);
                    padding: var(--space-2);
                    min-width: 150px;
                    z-index: 100;
                    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
                }

                .dropdown-item {
                    display: flex;
                    align-items: center;
                    gap: var(--space-2);
                    width: 100%;
                    padding: var(--space-3);
                    background: transparent;
                    border: none;
                    border-radius: var(--radius-md);
                    color: var(--color-text-primary);
                    font-size: var(--text-sm);
                    cursor: pointer;
                    transition: all var(--transition-fast);
                }

                .dropdown-item:hover {
                    background: rgba(255, 255, 255, 0.05);
                }

                .dropdown-item.danger {
                    color: var(--color-error);
                }

                .dropdown-item.danger:hover {
                    background: rgba(239, 68, 68, 0.1);
                }

                .group-members {
                    display: flex;
                    margin-bottom: var(--space-4);
                }

                .member-avatar {
                    width: 32px;
                    height: 32px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: var(--color-bg-tertiary);
                    border: 2px solid var(--color-bg-secondary);
                    border-radius: var(--radius-full);
                    font-size: var(--text-xs);
                    font-weight: 500;
                    overflow: hidden;
                }

                .member-avatar img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                }

                .member-avatar.more {
                    background: var(--color-accent-primary);
                    color: white;
                    font-size: 10px;
                }

                .group-stats {
                    display: flex;
                    gap: var(--space-6);
                    padding: var(--space-4) 0;
                    border-top: 1px solid var(--glass-border);
                    border-bottom: 1px solid var(--glass-border);
                    margin-bottom: var(--space-4);
                }

                .stat {
                    display: flex;
                    align-items: center;
                    gap: var(--space-2);
                    font-size: var(--text-sm);
                    color: var(--color-text-secondary);
                }

                .group-balance {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }

                .balance {
                    display: flex;
                    flex-direction: column;
                }

                .balance span {
                    font-size: var(--text-xs);
                    color: var(--color-text-muted);
                }

                .balance strong {
                    font-size: var(--text-lg);
                }

                .balance.positive strong {
                    color: var(--color-success);
                }

                .balance.negative strong {
                    color: var(--color-error);
                }

                .balance.settled span {
                    color: var(--color-success);
                    font-weight: 500;
                }

                .group-card.create-group {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border: 2px dashed var(--glass-border);
                    background: transparent;
                }

                .group-card.create-group:hover {
                    border-color: var(--color-accent-primary);
                    background: rgba(59, 130, 246, 0.05);
                }

                .create-content {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    padding: var(--space-6);
                }

                .create-icon {
                    width: 64px;
                    height: 64px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: rgba(59, 130, 246, 0.1);
                    color: var(--color-accent-primary);
                    border-radius: var(--radius-xl);
                }
            `}</style>
    </div>
  );
};

export default Groups;
