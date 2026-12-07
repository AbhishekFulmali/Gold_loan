import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AppThemeProvider } from '../../context/ThemeContext';
import { AuthProvider } from '../../context/AuthContext';
import { NotificationProvider } from '../../context/NotificationContext';
import ErrorBoundary from '../../components/ErrorBoundary';

/**
 * AppProviders — wraps the entire app with all required providers.
 * Order: Theme → ErrorBoundary → Auth → Notification → Router
 */
export default function AppProviders({ children }) {
  return (
    <AppThemeProvider>
      <ErrorBoundary>
        <AuthProvider>
          <NotificationProvider>
            <BrowserRouter basename='/sarfaesi-management'>
              {children}
            </BrowserRouter>
          </NotificationProvider>
        </AuthProvider>
      </ErrorBoundary>
    </AppThemeProvider>
  );
}

