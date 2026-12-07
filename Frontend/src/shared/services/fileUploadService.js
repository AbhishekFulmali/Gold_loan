import { apiClient } from '../api/axiosInstance';

export const uploadFile = async (file, accountId, fileType, entityType, entityId) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('account_id', accountId);
  formData.append('file_type', fileType);
  formData.append('entity_type', entityType);
  formData.append('entity_id', entityId);

  const res = await apiClient.post('/sarfaesi-management/api/v1/uploads/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
  return res.data;
};

export const getFilesByEntity = async (entityType, entityId) => {
  const res = await apiClient.get(`/sarfaesi-management/api/v1/uploads/entity/${entityType}/${entityId}`);
  return res.data;
};

export const getFilesByEntities = async (entityType, entityIds) => {
  const res = await apiClient.post(`/sarfaesi-management/api/v1/uploads/entity/${entityType}/batch`, entityIds);
  return res.data;
};

export const getFilesByAccount = async (accountId) => {
  const res = await apiClient.get(`/sarfaesi-management/api/v1/uploads/account/${accountId}`);
  return res.data;
};

export const deleteFile = async (fileId) => {
  const res = await apiClient.delete(`/sarfaesi-management/api/v1/uploads/${fileId}`);
  return res.data;
};

export const downloadFile = async (fileId) => {
  const res = await apiClient.get(`/sarfaesi-management/api/v1/uploads/download/${fileId}`, {
    responseType: 'blob'
  });
  return res.data;
};
