import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import {
  Box, Card, CardContent, Typography, Button, CircularProgress,
  InputAdornment, IconButton, TextField, Avatar,
} from '@mui/material';
import PersonIcon from '@mui/icons-material/Person';
import LockIcon from '@mui/icons-material/Lock';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import GavelIcon from '@mui/icons-material/Gavel';

import { useAuth } from '../../../context/AuthContext';
import { useNotification } from '../../../context/NotificationContext';
import { login } from '../services/authService';
import { handleApiError } from '../../../shared/api/axiosInstance';
import { SUCCESS_MESSAGES } from '../../../shared/constants/appConstants';
import { useAppTheme } from '@/context/ThemeContext';
import logoImg from '../../../assets/images/logo1.jpg';
import cbiImg from '../../../assets/images/cbi.jpg';

const validationSchema = Yup.object({
  username: Yup.string().required('Employee ID is required'),
  password: Yup.string().required('Password is required'),
});

export default function LoginPage() {
  const { COLORS, mode } = useAppTheme();
  const navigate = useNavigate();
  const { login: authLogin } = useAuth();
  const { showSuccess, showError } = useNotification();
  const [showPassword, setShowPassword] = useState(false);

  const onSubmit = async (values, { setSubmitting }) => {
    try {
      const result = await login(values);
      authLogin(result);
      showSuccess(SUCCESS_MESSAGES.LOGIN_SUCCESS);
      navigate('/dashboard');
    } catch (error) {
      showError(handleApiError(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box sx={{
      minHeight: '100vh',
      display: 'flex',
      background: mode === 'dark'
        ? `linear-gradient(135deg, ${COLORS.background} 0%, ${COLORS.surfaceElevated} 100%)`
        : `linear-gradient(135deg, ${COLORS.primary} 0%, ${COLORS.primaryLight} 50%, ${COLORS.secondary} 100%)`,
    }}>
      {/* Left — Branding Panel */}
      <Box sx={{
        display: { xs: 'none', md: 'flex' },
        width: '50%',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        p: 6,
        color: '#fff',
      }}>
        <Box sx={{ textAlign: 'center' }}>
          <Box sx={{
            width: 180, height: 60,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            mx: 'auto', mb: 3,
            overflow: 'hidden'
          }}>
            <Box component="img" src={cbiImg} alt="CBI Logo" sx={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          </Box>
          <Typography variant="h3" sx={{ fontWeight: 800, mb: 1, letterSpacing: '-0.02em', color: '#ffffff' }}>
            SARFAESI Portal
          </Typography>
          <Typography variant="h6" sx={{ fontWeight: 400, color: '#ffffff', opacity: 1, mb: 3 }}>
            Securitisation & Reconstruction of Financial Assets
          </Typography>
          <Typography variant="body1" sx={{ color: '#ffffff', opacity: 0.95, maxWidth: 400, mx: 'auto', lineHeight: 1.8 }}>
            Streamlined management of NPA accounts, Section 13(2) notices,
            possession proceedings, and asset recovery tracking.
          </Typography>

          {/* Feature pills 
          <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'center', mt: 4, flexWrap: 'wrap' }}>
            {['Maker-Checker Workflow', 'Section 13(2)', 'Auction Management'].map((f) => (
              <Box key={f} sx={{
                px: 2, py: 0.8, borderRadius: 5,
                bgcolor: 'rgba(255,255,255,0.12)',
                backdropFilter: 'blur(4px)',
                fontSize: '0.8rem', fontWeight: 500,
              }}>
                {f}
              </Box>
            ))}
          </Box>*/}
        </Box>
      </Box>

      {/* Right — Login Card */}
      <Box sx={{
        display: 'flex', justifyContent: 'center', alignItems: 'center',
        width: { xs: '100%', md: '50%' },
        p: 3,
      }}>
        <Card sx={{
          width: '100%', maxWidth: 440,
          borderRadius: 4,
          boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
          border: 'none',
        }}>
          <CardContent sx={{ p: 5 }}>
            {/* Logo */}
            <Box sx={{ textAlign: 'center', mb: 4 }}>
              <Box
                component="img"
                src={logoImg}
                alt="Central Bank of India Logo"
                sx={{ height: 64, mx: 'auto', mb: 2, display: 'block', objectFit: 'contain' }}
              />
              <Typography variant="h5" sx={{ fontWeight: 700, color: COLORS.textPrimary }}>
                Welcome Back
              </Typography>
              <Typography variant="body2" sx={{ color: COLORS.textSecondary, mt: 0.5 }}>
                Sign in to SARFAESI Management Portal
              </Typography>
            </Box>

            {/* Form */}
            <Formik
              initialValues={{ username: '', password: '' }}
              validationSchema={validationSchema}
              onSubmit={onSubmit}
            >
              {({ values, errors, touched, handleChange, handleBlur, isSubmitting }) => (
                <Form>
                  <TextField
                    name="username"
                    label="Employee ID"
                    placeholder="Enter your Employee ID"
                    value={values.username}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.username && Boolean(errors.username)}
                    helperText={touched.username && errors.username}
                    fullWidth
                    disabled={isSubmitting}
                    sx={{ mb: 2.5 }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <PersonIcon sx={{ color: COLORS.textMuted }} />
                        </InputAdornment>
                      ),
                    }}
                    InputLabelProps={{ shrink: true }}
                  />

                  <TextField
                    name="password"
                    label="Password"
                    placeholder="Enter your password"
                    type={showPassword ? 'text' : 'password'}
                    value={values.password}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.password && Boolean(errors.password)}
                    helperText={touched.password && errors.password}
                    fullWidth
                    disabled={isSubmitting}
                    sx={{ mb: 3 }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <LockIcon sx={{ color: COLORS.textMuted }} />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" size="small">
                            {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                    InputLabelProps={{ shrink: true }}
                  />

                  <Button
                    type="submit"
                    variant="contained"
                    fullWidth
                    disabled={isSubmitting}
                    size="large"
                    sx={{
                      py: 1.5,
                      fontSize: '1rem',
                      fontWeight: 600,
                      borderRadius: 2,
                      background: `linear-gradient(135deg, ${COLORS.primary} 0%, ${COLORS.primaryLight} 100%)`,
                      '&:hover': {
                        background: `linear-gradient(135deg, ${COLORS.primaryDark} 0%, ${COLORS.primary} 100%)`,
                        transform: 'translateY(-1px)',
                        boxShadow: '0 6px 20px rgba(27,42,74,0.35)',
                      },
                    }}
                  >
                    {isSubmitting ? (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CircularProgress size={20} color="inherit" />
                        Signing in...
                      </Box>
                    ) : (
                      'Sign In'
                    )}
                  </Button>
                </Form>
              )}
            </Formik>

            <Typography variant="caption" sx={{ display: 'block', textAlign: 'center', mt: 3, color: COLORS.textMuted }}>
              Central Bank of India — SARFAESI Module v1.0
            </Typography>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}
