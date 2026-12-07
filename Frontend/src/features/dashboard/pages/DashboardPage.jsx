import React from 'react';
import { Box, Paper, Typography, Grid, Chip } from '@mui/material';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import PageHeader from '../../../components/common/PageHeader';
import { useAuth } from '../../../context/AuthContext';
import { useAppTheme } from '@/context/ThemeContext';

export default function DashboardPage() {
  const { user, role } = useAuth();
  const { COLORS } = useAppTheme();

  return (
    <Box>
      <PageHeader
        title="Dashboard"
        subtitle="Welcome to the Gold Loan Management Portal"
      />

      <Paper
        elevation={0}
        sx={{
          p: 3,
          borderRadius: 2,
          border: `1px solid ${COLORS.border}`,
          bgcolor: COLORS.surface,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <AccountBalanceIcon sx={{ fontSize: 36, color: COLORS.primary }} />
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, color: COLORS.textPrimary }}>
              Welcome, {user?.employeeName || user?.employeeId || 'User'}
            </Typography>
            <Typography variant="body2" sx={{ color: COLORS.textMuted }}>
              Employee ID: {user?.employeeId || '-'} | Role:{' '}
              <Chip label={role || 'N/A'} size="small" color="primary" sx={{ ml: 0.5 }} />
            </Typography>
          </Box>
        </Box>

        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={12} sm={4}>
            <Typography variant="caption" sx={{ color: COLORS.textMuted }}>
              Branch
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {user?.branchName || '-'} ({user?.branchId || '-'})
            </Typography>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography variant="caption" sx={{ color: COLORS.textMuted }}>
              Region
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {user?.regionName || '-'}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography variant="caption" sx={{ color: COLORS.textMuted }}>
              Zone
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {user?.zoneName || '-'}
            </Typography>
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
}
