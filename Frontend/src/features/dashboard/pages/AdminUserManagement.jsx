import React, { useState, useEffect } from 'react';
import {
  Box, Paper, Typography, Button, CircularProgress,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Dialog, DialogTitle, DialogContent, DialogActions, Grid, IconButton, Chip,
  TextField, MenuItem, InputAdornment
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import { useNotification } from '../../../context/NotificationContext';
import { handleApiError } from '../../../shared/api/axiosInstance';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../../components/common/PageHeader';
import { useAppTheme } from '@/context/ThemeContext';
import { useAuth } from '../../../context/AuthContext';
import { getRoleMappings, createRoleMapping, deleteRoleMapping, getEmployeeDetails } from '../services/adminService';

const ROLES = ['MAKER', 'CHECKER', 'ADMIN', 'CO'];

export default function AdminUserManagement() {
  const { COLORS } = useAppTheme();
  const { showSuccess, showError } = useNotification();
  const { auth } = useAuth();
  const navigate = useNavigate();

  const userLocationType = (auth?.user?.locationType || '').trim().toUpperCase();
  const isDO = userLocationType === 'DO' || userLocationType.includes('DO');

  const [mappings, setMappings] = useState([]);
  const [loading, setLoading] = useState(true);

  const [openModal, setOpenModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [fetchingUser, setFetchingUser] = useState(false);

  const [formData, setFormData] = useState({
    role: '',
    employee_id: '',
    designation: '',
    department: '',
    priority: 100
  });

  useEffect(() => {
    if (isDO) {
      fetchMappings();
    }
  }, [isDO]);

  const fetchMappings = async () => {
    try {
      setLoading(true);
      const data = await getRoleMappings();
      setMappings(data);
    } catch (err) {
      showError(handleApiError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleOpen = () => {
    setFormData({ role: '', employee_id: '', designation: '', department: '', priority: 100 });
    setOpenModal(true);
  };

  const handleClose = () => {
    setOpenModal(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const fetchEmployee = async () => {
    if (!formData.employee_id) return;
    try {
      setFetchingUser(true);
      const user = await getEmployeeDetails(formData.employee_id);
      if (user) {
        setFormData(prev => ({
          ...prev,
          designation: user.designation || '',
          department: user.department || ''
        }));
        showSuccess(`Fetched details for ${user.employeeName}`);
      } else {
        showError("Employee not found or inactive.");
      }
    } catch (err) {
      showError(handleApiError(err));
    } finally {
      setFetchingUser(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.role) {
      showError("Please select a role.");
      return;
    }

    // Prepare payload
    const payload = {
      role: formData.role,
      employee_id: formData.employee_id ? parseInt(formData.employee_id) : null,
      designation: formData.designation || null,
      department: formData.department || null,
      priority: parseInt(formData.priority) || 100
    };

    try {
      setSaving(true);
      await createRoleMapping(payload);
      showSuccess("Role mapping created successfully!");
      setOpenModal(false);
      fetchMappings();
    } catch (err) {
      showError(handleApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (mappingId) => {
    if (!window.confirm("Are you sure you want to delete this role mapping?")) return;

    try {
      setLoading(true);
      await deleteRoleMapping(mappingId);
      showSuccess("Role mapping deleted.");
      fetchMappings();
    } catch (err) {
      showError(handleApiError(err));
      setLoading(false);
    }
  };

  if (!isDO) {
    return (
      <Box sx={{ p: 4, display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <Paper
          sx={{
            p: 5,
            maxWidth: 540,
            textAlign: 'center',
            borderRadius: 2,
            border: `1px solid ${COLORS.border}`
          }}
        >
          <Typography variant="h5" color="error" fontWeight={700} gutterBottom>
            Access Denied
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            User Management is exclusively available to administrators with Location Type <strong>DO</strong> (Departmental / Central Office).
          </Typography>
          <Button variant="contained" color="primary" onClick={() => navigate('/dashboard')}>
            Back to Dashboard
          </Button>
        </Paper>
      </Box>
    );
  }

  return (
    <Box>
      <PageHeader
        title="User Role Management"
        subtitle="Configure role mappings for Makers, Checkers, and Admins based on Employee ID or Designation."
        breadcrumbs={[
          { label: 'Admin Dashboard', path: '/dashboard' },
          { label: 'User Management', path: '/admin/users' }
        ]}
        action={{
          label: 'Add Role Mapping',
          icon: <AddIcon />,
          onClick: handleOpen
        }}
      />

      <Paper sx={{ p: 0, borderRadius: 3, overflow: 'hidden', border: `1px solid ${COLORS.border}` }}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}>
            <CircularProgress />
          </Box>
        ) : (
          <TableContainer>
            <Table>
              <TableHead sx={{ bgcolor: COLORS.surfaceElevated }}>
                <TableRow>
                  <TableCell><strong>Role</strong></TableCell>
                  <TableCell><strong>Employee ID</strong></TableCell>
                  <TableCell><strong>Designation</strong></TableCell>
                  <TableCell><strong>Department</strong></TableCell>
                  <TableCell><strong>Priority</strong></TableCell>
                  <TableCell><strong>Status</strong></TableCell>
                  <TableCell align="right"><strong>Actions</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {mappings.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 3 }}>
                      <Typography variant="body2" color="text.secondary">No role mappings found.</Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  mappings.map((row) => (
                    <TableRow key={row.mapping_id} hover>
                      <TableCell>
                        <Chip
                          label={row.role}
                          size="small"
                          color={row.role === 'ADMIN' ? 'error' : row.role === 'CHECKER' ? 'warning' : 'primary'}
                          sx={{ fontWeight: 600 }}
                        />
                      </TableCell>
                      <TableCell>{row.employee_id || '—'}</TableCell>
                      <TableCell>{row.designation || '—'}</TableCell>
                      <TableCell>{row.department || '—'}</TableCell>
                      <TableCell>{row.priority}</TableCell>
                      <TableCell>
                        <Chip
                          label={row.is_active === 'Y' ? 'Active' : 'Inactive'}
                          size="small"
                          color={row.is_active === 'Y' ? 'success' : 'default'}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell align="right">
                        <IconButton size="small" color="error" onClick={() => handleDelete(row.mapping_id)}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      {/* ADD MODAL */}
      <Dialog open={openModal} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 600 }}>Create User Role Mapping</DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent dividers>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              You can map a role to a specific Employee ID, or map it to a Designation/Department globally.
            </Typography>
            <Grid container spacing={3} sx={{ mt: 0.5 }}>
              <Grid size={{ xs: 12, sm: 5 }}>
                <TextField
                  select
                  fullWidth
                  label="Role *"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                >
                  {ROLES.map(r => (
                    <MenuItem key={r} value={r}>{r}</MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, sm: 7 }}>
                <TextField
                  fullWidth
                  label="Employee ID (PF No.)"
                  name="employee_id"
                  value={formData.employee_id}
                  onChange={handleChange}
                  type="number"
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <Button
                          variant="contained"
                          color="primary"
                          onClick={fetchEmployee}
                          disabled={!formData.employee_id || fetchingUser}
                          sx={{ textTransform: 'none', whiteSpace: 'nowrap', mr: -1, borderRadius: 1 }}
                          disableElevation
                        >
                          {fetchingUser ? 'Fetching...' : 'Fetch Details'}
                        </Button>
                      </InputAdornment>
                    )
                  }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="Designation"
                  name="designation"
                  value={formData.designation}
                  onChange={handleChange}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="Department"
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  label="Priority"
                  name="priority"
                  value={formData.priority}
                  onChange={handleChange}
                  type="number"
                  helperText="Lower number = Higher Priority (e.g., 1 is highest)"
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={handleClose} color="inherit">Cancel</Button>
            <Button type="submit" variant="contained" disabled={saving}>
              {saving ? 'Saving...' : 'Save Mapping'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
}
