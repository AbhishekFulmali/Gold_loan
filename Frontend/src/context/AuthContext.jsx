import React, { createContext, useContext, useState, useEffect } from 'react';
import { STORAGE_KEYS } from '../shared/constants/appConstants';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load auth once on app start
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.AUTH);
    if (stored) {
      try {
        setAuth(JSON.parse(stored));
      } catch (err) {
        console.error('Invalid auth in localStorage', err);
        localStorage.removeItem(STORAGE_KEYS.AUTH);
      }
    }
    setLoading(false);
  }, []);

  /**
   * Login function - stores complete user data from login response
   * @param {Object} data - Login response data
   */
  const login = (data) => {
    const userData = {
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      role: data.user.role,
      user: {
        id: data.user.id,
        employeeId: data.user.employeeId,
        employeeName: data.user.employeeName,
        email: data.user.email,
        department: data.user.department,
        designation: data.user.designation,
        role: data.user.role,
        pfId:data.user.pfId,
        branchId: data.user.branchId,
        branchName: data.user.branchName,
        regionId: data.user.regionId,
        regionName: data.user.regionName,
        zoneId: data.user.zoneId,
        zoneName: data.user.zoneName,
        locationType: data.user.locationType,
      },
    };
    
    setAuth(userData);
    localStorage.setItem(STORAGE_KEYS.AUTH, JSON.stringify(userData));
  };

  /**
   * Update access token after refresh
   */
  const updateAccessToken = (newToken) => {
    if (!auth) return;
    const updated = { ...auth, accessToken: newToken };
    setAuth(updated);
    localStorage.setItem(STORAGE_KEYS.AUTH, JSON.stringify(updated));
  };

  /**
   * Logout function
   */
  const logout = () => {
    setAuth(null);
    localStorage.removeItem(STORAGE_KEYS.AUTH);
  };

  /**
   * Force logout with redirect
   */
  const forceLogout = () => {
    logout();
    window.location.href = '/sarfaesi-management/login';
  };

  const isAuthenticated = !!auth?.accessToken;

  return (
    <AuthContext.Provider
      value={{
        auth,
        user: auth?.user,
        role: auth?.role,
        login,
        logout,
        loading,
        updateAccessToken,
        forceLogout,
        isAuthenticated,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
