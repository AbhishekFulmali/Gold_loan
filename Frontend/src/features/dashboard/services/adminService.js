import { apiClient } from '../../../shared/api/axiosInstance';

/**
 * Fetch employee details by ID
 * @param {string} employeeId 
 */
export const getEmployeeDetails = async (employeeId) => {
  const response = await apiClient.get('/sarfaesi-management/api/v1/user/get-details', { params: { employee_id: employeeId } });
  return response.data;
};

/**
 * Fetch all user role mappings.
 * @param {string} [role] Optional role filter
 * @returns {Promise<Array>} List of role mappings
 */
export const getRoleMappings = async (role = null) => {
  const params = role ? { role } : {};
  const response = await apiClient.get('/sarfaesi-management/api/v1/user/role-mappings', { params });
  return response.data;
};

/**
 * Create a new role mapping.
 * @param {Object} data Mapping data: { role, employee_id, designation, department, priority }
 * @returns {Promise<Object>} Created mapping
 */
export const createRoleMapping = async (data) => {
  const response = await apiClient.post('/sarfaesi-management/api/v1/user/role-mappings', data);
  return response.data;
};

/**
 * Delete a role mapping.
 * @param {number} mappingId 
 * @returns {Promise<boolean>} Success status
 */
export const deleteRoleMapping = async (mappingId) => {
  const response = await apiClient.delete(`/sarfaesi-management/api/v1/user/role-mappings/${mappingId}`);
  return response.data;
};
