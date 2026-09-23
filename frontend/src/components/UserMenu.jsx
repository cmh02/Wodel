import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export default function UserMenu() {
  const {
    currentUser,
    users,
    switchUser,
    logout,
    openAuthModal
  } = useAuth();

  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!currentUser) {
    return (
      <div className="user-nav-container">
        <button
          type="button"
          className="btn-auth-trigger"
          onClick={() => openAuthModal('login')}
          id="btn-login-trigger"
        >
          <span>👤</span> Sign In / Sign Up
        </button>
      </div>
    );
  }

  return (
    <div className="user-nav-container" ref={dropdownRef}>
      <button
        type="button"
        className="user-pill-btn"
        onClick={() => setIsOpen(prev => !prev)}
        id="user-menu-pill"
        title="Account & Profile Settings"
      >
        <span className="user-pill-avatar" style={{ borderColor: currentUser.color || '#a855f7' }}>
          {currentUser.avatar || '🏋️‍♂️'}
        </span>
        <div className="user-pill-info">
          <span className="user-pill-name">{currentUser.name}</span>
          <span className="user-pill-role">{currentUser.role || 'Athlete'}</span>
        </div>
        <span className="user-pill-chevron">{isOpen ? '▲' : '▼'}</span>
      </button>

      {isOpen && (
        <div className="user-dropdown-menu" id="user-dropdown-menu">
          <div className="dropdown-header">
            <div className="dropdown-user-main">
              <span className="dropdown-large-avatar" style={{ backgroundColor: `${currentUser.color || '#a855f7'}22` }}>
                {currentUser.avatar || '🏋️‍♂️'}
              </span>
              <div>
                <p className="dropdown-fullname">{currentUser.name}</p>
                <p className="dropdown-email">{currentUser.email}</p>
              </div>
            </div>
            <div className="dropdown-demographics-preview">
              <span>🎂 {currentUser.birthday}</span>
              <span>⚡️ {currentUser.bodyWeight} lbs</span>
            </div>
          </div>

          <div className="dropdown-divider"></div>

          <button
            type="button"
            className="dropdown-item"
            onClick={() => {
              setIsOpen(false);
              openAuthModal('profile');
            }}
            id="menu-item-profile"
          >
            <span className="item-icon">⚙️</span>
            <span>Account Details & Profile</span>
          </button>

          <button
            type="button"
            className="dropdown-item"
            onClick={() => {
              setIsOpen(false);
              openAuthModal('signup');
            }}
            id="menu-item-new-user"
          >
            <span className="item-icon">➕</span>
            <span>Create New User Profile</span>
          </button>

          {/* Quick Switch Section */}
          {users.length > 1 && (
            <>
              <div className="dropdown-section-title">Switch Account</div>
              <div className="quick-switch-list">
                {users
                  .filter(u => u.id !== currentUser.id)
                  .map(user => (
                    <button
                      key={user.id}
                      type="button"
                      className="quick-switch-btn"
                      onClick={() => {
                        switchUser(user.id);
                        setIsOpen(false);
                      }}
                    >
                      <span className="switch-avatar">{user.avatar}</span>
                      <div className="switch-info">
                        <span className="switch-name">{user.name}</span>
                        <span className="switch-meta">{user.bodyWeight} lbs • {user.currentAge} yrs</span>
                      </div>
                    </button>
                  ))}
              </div>
            </>
          )}

          <div className="dropdown-divider"></div>

          <button
            type="button"
            className="dropdown-item logout-item"
            onClick={() => {
              logout();
              setIsOpen(false);
            }}
            id="menu-item-logout"
          >
            <span className="item-icon">🚪</span>
            <span>Sign Out</span>
          </button>
        </div>
      )}
    </div>
  );
}
