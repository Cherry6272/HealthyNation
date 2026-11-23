import React, { createContext, useContext, useEffect, useState } from 'react';
import { UserProfile, UserRole } from '../types/database';

interface AuthContextType {
  user: UserProfile | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isStaff: boolean;
  loginAs: (role: UserRole) => void;
  logout: () => void;
}

const DEMO_USERS: Record<UserRole, UserProfile> = {
  admin: {
    id: 'usr_admin_001',
    role: 'admin',
    fullName: 'Rohan Varma (Admin)',
    email: 'admin@healthynation.in',
    phone: '+91 99999 88888',
    status: 'active',
    createdAt: new Date().toISOString(),
  },
  staff: {
    id: 'usr_staff_001',
    role: 'staff',
    fullName: 'Pooja Nair (Counter Staff)',
    email: 'staff@healthynation.in',
    phone: '+91 88888 77777',
    status: 'active',
    createdAt: new Date().toISOString(),
  },
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const stored = localStorage.getItem('hn_auth_user');
      if (stored) return JSON.parse(stored);
    } catch {}
    // Default to Staff logged in for instant POS evaluation
    return DEMO_USERS.staff;
  });

  const loginAs = (role: UserRole) => {
    const selected = DEMO_USERS[role];
    setUser(selected);
    localStorage.setItem('hn_auth_user', JSON.stringify(selected));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('hn_auth_user');
  };

  const role = user?.role || null;
  const isAuthenticated = Boolean(user);
  const isAdmin = role === 'admin';
  const isStaff = role === 'staff' || role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isAuthenticated,
        isAdmin,
        isStaff,
        loginAs,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

