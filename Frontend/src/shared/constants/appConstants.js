/**
 * Gold Loan Portal — Application Constants
 */

// API Configuration
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_BASE_URL,
  TIMEOUT: 60000,
};

// API Endpoints
export const ENDPOINTS = {
  AUTH: {
    LOGIN: '/sarfaesi-management/api/v1/auth/login',
    LOGOUT: '/sarfaesi-management/api/v1/auth/logout',
    REFRESH: '/sarfaesi-management/api/v1/auth/refresh',
  },
  USER: {
    MY_ROLE: '/sarfaesi-management/api/v1/user/my-role',
  },
  APPRAISER_ATTENDANCE: {
    APPRAISERS: '/sarfaesi-management/api/v1/appraiser-attendance/appraisers',
    BASE: '/sarfaesi-management/api/v1/appraiser-attendance/',
    FINANCIAL_YEARS: '/sarfaesi-management/api/v1/appraiser-attendance/financial-years',
    REPORT: '/sarfaesi-management/api/v1/appraiser-attendance/report',
    PROFILE: (appraiserId) =>
      `/sarfaesi-management/api/v1/appraiser-attendance/appraiser/${encodeURIComponent(appraiserId)}/history`,
  },
};

// User Roles
export const USER_ROLES = {
  MAKER: 'MAKER',
  CHECKER: 'CHECKER',
  ADMIN: 'ADMIN',
};

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: [10, 25, 50, 100],
};

// Local Storage Keys
export const STORAGE_KEYS = {
  AUTH: 'auth',
};

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  UNAUTHORIZED: 'You are not authorized. Please login again.',
  FORBIDDEN: 'You do not have permission to perform this action.',
  NOT_FOUND: 'The requested resource was not found.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  SERVER_ERROR: 'Server error. Please try again later.',
  UNKNOWN_ERROR: 'An unexpected error occurred.',
};

// Success Messages
export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'Login successful!',
  LOGOUT_SUCCESS: 'Logged out successfully',
  DOWNLOAD_SUCCESS: 'Download completed successfully',
};
