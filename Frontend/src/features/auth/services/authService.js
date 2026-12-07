import { apiClient } from '../../../shared/api/axiosInstance';
import { ENDPOINTS } from '../../../shared/constants/appConstants';

/**
 * Authentication Service
 * Handles all authentication-related API calls
 */

/**
 * Login user
 * @param {Object} credentials - {username, password}
 * @returns {Promise} Login response with user data and tokens
 */
export const login = async ({ username, password }) => {
  const formData = new URLSearchParams();
  const encodedUsername = btoa(unescape(encodeURIComponent(username)));
  const encodedPassword = btoa(unescape(encodeURIComponent(password)));
  
  formData.append('username', encodedUsername);
  formData.append('password', encodedPassword);

  const response = await apiClient.post(ENDPOINTS.AUTH.LOGIN, formData, {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  });

  return response.data;
};

/**
 * Logout user
 */
export const logout = async () => {
  const response = await apiClient.post(ENDPOINTS.AUTH.LOGOUT);
  return response.data;
};

/**
 * Get current user's role
 */
export const getMyRole = async () => {
  const response = await apiClient.get(ENDPOINTS.USER.MY_ROLE);
  return response.data;
};
