import React, { createContext, useContext, useState, useEffect } from 'react';

const STORAGE_USERS_KEY = 'wodle_users_db';
const STORAGE_SESSION_KEY = 'wodle_active_user_id';

// Default initial users
const DEFAULT_USERS = [
  {
    id: 'user-chris',
    name: 'Chris Hinkson',
    username: 'chris',
    email: 'chris@wodle.app',
    role: 'Athlete / Developer',
    birthday: '2002-05-14',
    currentAge: 24,
    bodyWeight: 140.0,
    avatar: '🏋️‍♂️',
    color: '#a855f7',
    joinedDate: '2024-01-15',
    savedDatasetsCount: 2
  },
  {
    id: 'user-alex',
    name: 'Alex Mercer',
    username: 'alexm',
    email: 'alex@powerlift.io',
    role: 'Powerlifter',
    birthday: '1998-11-20',
    currentAge: 27,
    bodyWeight: 185.5,
    avatar: '⚡️',
    color: '#3b82f6',
    joinedDate: '2024-06-10',
    savedDatasetsCount: 1
  }
];

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_USERS_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.warn('Failed to load users from localStorage:', e);
    }
    return DEFAULT_USERS;
  });

  const [currentUserId, setCurrentUserId] = useState(() => {
    try {
      const activeId = localStorage.getItem(STORAGE_SESSION_KEY);
      if (activeId) return activeId;
    } catch (e) {
      console.warn('Failed to load session from localStorage:', e);
    }
    return DEFAULT_USERS[0].id;
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState('profile'); // 'login' | 'signup' | 'profile'

  // Persist users
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(users));
    } catch (e) {
      console.warn('Failed to save users to localStorage:', e);
    }
  }, [users]);

  // Persist active session
  useEffect(() => {
    try {
      if (currentUserId) {
        localStorage.setItem(STORAGE_SESSION_KEY, currentUserId);
      } else {
        localStorage.removeItem(STORAGE_SESSION_KEY);
      }
    } catch (e) {
      console.warn('Failed to save session to localStorage:', e);
    }
  }, [currentUserId]);

  const currentUser = users.find(u => u.id === currentUserId) || null;

  const login = (emailOrUsername, password = '') => {
    const trimmed = emailOrUsername.trim().toLowerCase();
    const user = users.find(
      u => u.email.toLowerCase() === trimmed || u.username.toLowerCase() === trimmed
    );
    if (user) {
      setCurrentUserId(user.id);
      return { success: true, user };
    }
    return { success: false, error: 'User not found with that email/username.' };
  };

  const signup = (userData) => {
    const trimmedEmail = userData.email?.trim().toLowerCase() || '';
    const trimmedUsername = (userData.username || userData.name.split(' ')[0]).toLowerCase().replace(/[^a-z0-9]/g, '');

    // Check existing
    if (users.some(u => u.email.toLowerCase() === trimmedEmail)) {
      return { success: false, error: 'An account with this email already exists.' };
    }

    const newUser = {
      id: `user-${Date.now()}`,
      name: userData.name || 'New Athlete',
      username: trimmedUsername || `athlete_${Math.floor(Math.random() * 1000)}`,
      email: trimmedEmail || `athlete_${Date.now()}@wodle.app`,
      role: userData.role || 'Athlete',
      birthday: userData.birthday || '2000-01-01',
      currentAge: parseFloat(userData.currentAge) || 24,
      bodyWeight: parseFloat(userData.bodyWeight) || 150.0,
      avatar: userData.avatar || '🦾',
      color: userData.color || '#10b981',
      joinedDate: new Date().toISOString().split('T')[0],
      savedDatasetsCount: 0
    };

    setUsers(prev => [...prev, newUser]);
    setCurrentUserId(newUser.id);
    return { success: true, user: newUser };
  };

  const logout = () => {
    setCurrentUserId(null);
  };

  const switchUser = (userId) => {
    if (users.some(u => u.id === userId)) {
      setCurrentUserId(userId);
    }
  };

  const updateProfile = (updatedFields) => {
    if (!currentUserId) return;
    setUsers(prev =>
      prev.map(user => {
        if (user.id === currentUserId) {
          return { ...user, ...updatedFields };
        }
        return user;
      })
    );
  };

  const openAuthModal = (tab = 'profile') => {
    setAuthModalTab(tab);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  return (
    <AuthContext.Provider
      value={{
        users,
        currentUser,
        isAuthenticated: !!currentUser,
        login,
        signup,
        logout,
        switchUser,
        updateProfile,
        isAuthModalOpen,
        authModalTab,
        setAuthModalTab,
        openAuthModal,
        closeAuthModal
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
