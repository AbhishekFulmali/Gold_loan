import React from 'react';
import { Box } from '@mui/material';
import { Outlet } from 'react-router-dom';

/**
 * AuthLayout — full screen layout for login page (no sidebar/navbar).
 */
export default function AuthLayout() {
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#F5F6FA' }}>
      <Outlet />
    </Box>
  );
}
