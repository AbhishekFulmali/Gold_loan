import { apiClient } from '../../../shared/api/axiosInstance';
import { ENDPOINTS } from '../../../shared/constants/appConstants';

export const getBranchAppraisers = async () => {
  const response = await apiClient.get(ENDPOINTS.APPRAISER_ATTENDANCE.APPRAISERS);
  return response.data;
};

export const submitAppraiserAttendance = async (payload) => {
  const response = await apiClient.post(ENDPOINTS.APPRAISER_ATTENDANCE.BASE, payload);
  return response.data;
};

export const listBranchAttendance = async (limit = 100) => {
  const response = await apiClient.get(ENDPOINTS.APPRAISER_ATTENDANCE.BASE, {
    params: { limit },
  });
  return response.data;
};

export const getFinancialYears = async () => {
  const response = await apiClient.get(ENDPOINTS.APPRAISER_ATTENDANCE.FINANCIAL_YEARS);
  return response.data;
};

export const getAppraiserAttendanceReport = async ({ financial_year, month }) => {
  const response = await apiClient.get(ENDPOINTS.APPRAISER_ATTENDANCE.REPORT, {
    params: { financial_year, month },
  });
  return response.data;
};

export const getAppraiserProfileHistory = async (appraiserId, limit = 60) => {
  const response = await apiClient.get(
    ENDPOINTS.APPRAISER_ATTENDANCE.PROFILE(appraiserId),
    { params: { limit } }
  );
  return response.data;
};
