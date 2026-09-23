import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { clearAllCachedFiles } from '../utils/fileStorage';

const AVATAR_OPTIONS = ['🏋️‍♂️', '⚡️', '🦾', '🔥', '💪', '🏃‍♂️', '🎯', '🥇'];

export default function AuthModal({ onCacheCleared }) {
  const {
    currentUser,
    users,
    isAuthModalOpen,
    authModalTab,
    setAuthModalTab,
    closeAuthModal,
    login,
    signup,
    updateProfile
  } = useAuth();

  // Login form state
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Signup form state
  const [signupData, setSignupData] = useState({
    name: '',
    email: '',
    username: '',
    role: 'Athlete',
    birthday: '2000-01-01',
    currentAge: 24,
    bodyWeight: 155.0,
    avatar: '🏋️‍♂️'
  });
  const [signupError, setSignupError] = useState('');

  // Edit profile state
  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    role: '',
    birthday: '',
    currentAge: 24,
    bodyWeight: 140.0,
    avatar: '🏋️‍♂️'
  });
  const [profileSaveSuccess, setProfileSaveSuccess] = useState(false);
  const [cacheClearNotice, setCacheClearNotice] = useState(false);

  // Sync profileData when currentUser changes
  useEffect(() => {
    if (currentUser) {
      setProfileData({
        name: currentUser.name || '',
        email: currentUser.email || '',
        role: currentUser.role || 'Athlete',
        birthday: currentUser.birthday || '2002-05-14',
        currentAge: currentUser.currentAge || 24,
        bodyWeight: currentUser.bodyWeight || 140.0,
        avatar: currentUser.avatar || '🏋️‍♂️'
      });
    }
  }, [currentUser]);

  if (!isAuthModalOpen) return null;

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setLoginError('');
    if (!loginIdentifier.trim()) {
      setLoginError('Please enter your email or username.');
      return;
    }
    const result = login(loginIdentifier, loginPassword);
    if (result.success) {
      closeAuthModal();
    } else {
      setLoginError(result.error);
    }
  };

  const handleQuickDemoLogin = (user) => {
    login(user.email);
    closeAuthModal();
  };

  const handleSignupSubmit = (e) => {
    e.preventDefault();
    setSignupError('');
    if (!signupData.name.trim() || !signupData.email.trim()) {
      setSignupError('Please provide both your name and email.');
      return;
    }
    const result = signup(signupData);
    if (result.success) {
      closeAuthModal();
    } else {
      setSignupError(result.error);
    }
  };

  const handleProfileSave = (e) => {
    e.preventDefault();
    updateProfile(profileData);
    setProfileSaveSuccess(true);
    setTimeout(() => {
      setProfileSaveSuccess(false);
      closeAuthModal();
    }, 900);
  };

  const handleClearCacheClick = async () => {
    await clearAllCachedFiles();
    setCacheClearNotice(true);
    if (onCacheCleared) onCacheCleared();
    setTimeout(() => setCacheClearNotice(false), 2500);
  };

  // Helper to auto-calculate age when birthday changes
  const calculateAgeFromBirthday = (bdayString) => {
    try {
      const bday = new Date(bdayString);
      const today = new Date();
      let age = today.getFullYear() - bday.getFullYear();
      const m = today.getMonth() - bday.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < bday.getDate())) {
        age--;
      }
      return Math.max(1, age);
    } catch {
      return 24;
    }
  };

  return (
    <div className="modal-backdrop" onClick={closeAuthModal}>
      <div
        className="glass-card modal-container"
        onClick={(e) => e.stopPropagation()}
        id="auth-modal-card"
      >
        {/* Modal Header & Tabs */}
        <div className="modal-topbar">
          <div className="modal-tabs">
            {currentUser && (
              <button
                type="button"
                className={`modal-tab ${authModalTab === 'profile' ? 'active-tab' : ''}`}
                onClick={() => setAuthModalTab('profile')}
              >
                👤 Profile & Details
              </button>
            )}
            <button
              type="button"
              className={`modal-tab ${authModalTab === 'login' ? 'active-tab' : ''}`}
              onClick={() => setAuthModalTab('login')}
            >
              🔑 Log In
            </button>
            <button
              type="button"
              className={`modal-tab ${authModalTab === 'signup' ? 'active-tab' : ''}`}
              onClick={() => setAuthModalTab('signup')}
            >
              ✨ Sign Up
            </button>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={closeAuthModal}
            aria-label="Close Modal"
          >
            ✕
          </button>
        </div>

        {/* --- TAB 1: PROFILE & ACCOUNT DETAILS --- */}
        {authModalTab === 'profile' && currentUser && (
          <form onSubmit={handleProfileSave} className="modal-form-content">
            <div className="profile-hero-section">
              <div className="profile-hero-avatar">
                <span className="hero-emoji">{profileData.avatar}</span>
                <div className="emoji-picker-row">
                  {AVATAR_OPTIONS.map(em => (
                    <button
                      key={em}
                      type="button"
                      className={`emoji-btn ${profileData.avatar === em ? 'selected' : ''}`}
                      onClick={() => setProfileData(p => ({ ...p, avatar: em }))}
                    >
                      {em}
                    </button>
                  ))}
                </div>
              </div>

              <div className="profile-hero-details">
                <h3>{currentUser.name}</h3>
                <p className="profile-hero-subtitle">
                  Member since {currentUser.joinedDate} • {profileData.role}
                </p>
              </div>
            </div>

            <div className="modal-fields-grid">
              <div className="input-group">
                <label htmlFor="prof-name">Full Name</label>
                <input
                  id="prof-name"
                  className="input-control"
                  type="text"
                  value={profileData.name}
                  onChange={(e) => setProfileData(p => ({ ...p, name: e.target.value }))}
                />
              </div>

              <div className="input-group">
                <label htmlFor="prof-email">Email Address</label>
                <input
                  id="prof-email"
                  className="input-control"
                  type="email"
                  value={profileData.email}
                  onChange={(e) => setProfileData(p => ({ ...p, email: e.target.value }))}
                />
              </div>

              <div className="input-group">
                <label htmlFor="prof-role">Athlete Archetype / Role</label>
                <select
                  id="prof-role"
                  className="input-control"
                  value={profileData.role}
                  onChange={(e) => setProfileData(p => ({ ...p, role: e.target.value }))}
                >
                  <option value="Athlete">Athlete</option>
                  <option value="Powerlifter">Powerlifter</option>
                  <option value="Bodybuilder">Bodybuilder</option>
                  <option value="CrossFit / Functional">CrossFit / Functional</option>
                  <option value="Coach / Trainer">Coach / Trainer</option>
                </select>
              </div>

              <div className="input-group">
                <label htmlFor="prof-weight">Default Body Weight (lbs)</label>
                <input
                  id="prof-weight"
                  className="input-control"
                  type="number"
                  step="0.1"
                  value={profileData.bodyWeight}
                  onChange={(e) => setProfileData(p => ({ ...p, bodyWeight: parseFloat(e.target.value) || 0 }))}
                />
              </div>

              <div className="input-group">
                <label htmlFor="prof-bday">Birthday</label>
                <input
                  id="prof-bday"
                  className="input-control"
                  type="date"
                  value={profileData.birthday}
                  onChange={(e) => {
                    const newBday = e.target.value;
                    const computedAge = calculateAgeFromBirthday(newBday);
                    setProfileData(p => ({ ...p, birthday: newBday, currentAge: computedAge }));
                  }}
                />
              </div>

              <div className="input-group">
                <label htmlFor="prof-age">Calculated Age (years)</label>
                <input
                  id="prof-age"
                  className="input-control"
                  type="number"
                  step="0.1"
                  value={profileData.currentAge}
                  onChange={(e) => setProfileData(p => ({ ...p, currentAge: parseFloat(e.target.value) || 0 }))}
                />
              </div>
            </div>

            {/* Local Storage & Cache Management */}
            <div className="cache-management-box">
              <div className="cache-info">
                <h4>⚡️ Client-Side Dataset Cache</h4>
                <p>Selected CSV datasets are cached locally in your browser IndexedDB for instant load.</p>
              </div>
              <button
                type="button"
                className="btn-secondary-sm"
                onClick={handleClearCacheClick}
                id="btn-clear-cache"
              >
                🗑️ Clear Cached Files
              </button>
            </div>

            {cacheClearNotice && (
              <div className="status-notice-success">
                ✅ Cached CSV files cleared from browser storage.
              </div>
            )}

            {profileSaveSuccess && (
              <div className="status-notice-success">
                ✨ Profile & Demographics updated! Syncing to dashboard...
              </div>
            )}

            <div className="modal-action-row">
              <button type="button" className="btn-secondary" onClick={closeAuthModal}>
                Cancel
              </button>
              <button type="submit" className="btn-primary" id="btn-save-profile">
                Save & Apply Demographics
              </button>
            </div>
          </form>
        )}

        {/* --- TAB 2: LOG IN --- */}
        {authModalTab === 'login' && (
          <form onSubmit={handleLoginSubmit} className="modal-form-content">
            <div className="modal-title-desc">
              <h3>Welcome Back</h3>
              <p>Sign in to load your personalized training datasets and predictive models.</p>
            </div>

            {loginError && <div className="modal-error-badge">{loginError}</div>}

            <div className="input-group">
              <label htmlFor="login-identifier">Email or Username</label>
              <input
                id="login-identifier"
                className="input-control"
                type="text"
                placeholder="chris@wodle.app or chris"
                value={loginIdentifier}
                onChange={(e) => setLoginIdentifier(e.target.value)}
                autoFocus
              />
            </div>

            <div className="input-group">
              <label htmlFor="login-pass">Password (Mock)</label>
              <input
                id="login-pass"
                className="input-control"
                type="password"
                placeholder="••••••••"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
              />
            </div>

            <button type="submit" className="btn-primary full-width" id="btn-login-submit">
              Sign In to Account
            </button>

            {/* Quick Demo Sign In Box */}
            <div className="demo-accounts-box">
              <span className="demo-label">Or quick-fill demo athlete:</span>
              <div className="demo-btns-grid">
                {users.map(u => (
                  <button
                    key={u.id}
                    type="button"
                    className="demo-athlete-pill"
                    onClick={() => handleQuickDemoLogin(u)}
                  >
                    <span>{u.avatar}</span>
                    <span>{u.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <p className="modal-footer-switch">
              Don't have an account yet?{' '}
              <button
                type="button"
                className="inline-link-btn"
                onClick={() => setAuthModalTab('signup')}
              >
                Create one now
              </button>
            </p>
          </form>
        )}

        {/* --- TAB 3: SIGN UP --- */}
        {authModalTab === 'signup' && (
          <form onSubmit={handleSignupSubmit} className="modal-form-content">
            <div className="modal-title-desc">
              <h3>Create Athlete Account</h3>
              <p>Set up your profile to personalize e1RM trajectory predictions and demographics.</p>
            </div>

            {signupError && <div className="modal-error-badge">{signupError}</div>}

            <div className="modal-fields-grid">
              <div className="input-group">
                <label htmlFor="signup-name">Full Name</label>
                <input
                  id="signup-name"
                  className="input-control"
                  type="text"
                  placeholder="e.g. Jordan Lee"
                  value={signupData.name}
                  onChange={(e) => setSignupData(s => ({ ...s, name: e.target.value }))}
                  required
                />
              </div>

              <div className="input-group">
                <label htmlFor="signup-email">Email Address</label>
                <input
                  id="signup-email"
                  className="input-control"
                  type="email"
                  placeholder="jordan@example.com"
                  value={signupData.email}
                  onChange={(e) => setSignupData(s => ({ ...s, email: e.target.value }))}
                  required
                />
              </div>

              <div className="input-group">
                <label htmlFor="signup-bday">Birthday</label>
                <input
                  id="signup-bday"
                  className="input-control"
                  type="date"
                  value={signupData.birthday}
                  onChange={(e) => {
                    const bday = e.target.value;
                    const calculated = calculateAgeFromBirthday(bday);
                    setSignupData(s => ({ ...s, birthday: bday, currentAge: calculated }));
                  }}
                />
              </div>

              <div className="input-group">
                <label htmlFor="signup-weight">Body Weight (lbs)</label>
                <input
                  id="signup-weight"
                  className="input-control"
                  type="number"
                  step="0.1"
                  placeholder="165.0"
                  value={signupData.bodyWeight}
                  onChange={(e) => setSignupData(s => ({ ...s, bodyWeight: e.target.value }))}
                />
              </div>
            </div>

            <button type="submit" className="btn-primary full-width" id="btn-signup-submit">
              ✨ Create Account & Start Training
            </button>

            <p className="modal-footer-switch">
              Already have an account?{' '}
              <button
                type="button"
                className="inline-link-btn"
                onClick={() => setAuthModalTab('login')}
              >
                Sign In
              </button>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
