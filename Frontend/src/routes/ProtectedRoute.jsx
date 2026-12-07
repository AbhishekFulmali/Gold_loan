import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useEffect, useState } from 'react';
import { CircularProgress, Box } from '@mui/material';

export default function ProtectedRoute({ allowedRoles = [] }) {
  const { auth, loading, forceLogout } = useAuth();
  const [redirect, setRedirect] = useState(null);

  useEffect(() => {
    if (!loading) {
      if (!auth?.accessToken) {
        setRedirect('/login');
      } else if (!auth?.role) {
        forceLogout();
      } else if (!allowedRoles.includes(auth.role)) {
        setRedirect('/dashboard');
      }
    }
  }, [auth, loading, allowedRoles, forceLogout]);

  if (loading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        height="100vh"
      >
        <CircularProgress />
      </Box>
    );
  }

  if (redirect) {
    return <Navigate to={redirect} replace />;
  }

  return <Outlet />;
}
