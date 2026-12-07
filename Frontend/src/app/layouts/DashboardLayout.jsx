import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar, Toolbar, Typography, IconButton, Box, Drawer, List, ListItem,
  ListItemButton, ListItemIcon, ListItemText, Avatar, Menu, MenuItem,
  Divider, Tooltip, useMediaQuery, useTheme,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import DashboardIcon from '@mui/icons-material/Dashboard';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import RateReviewIcon from '@mui/icons-material/RateReview';
import PeopleIcon from '@mui/icons-material/People';
import LogoutIcon from '@mui/icons-material/Logout';
import PersonIcon from '@mui/icons-material/Person';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import AssessmentIcon from '@mui/icons-material/Assessment';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';

import { useAuth } from '../../context/AuthContext';
import { logout } from '../../features/auth/services/authService';
import { USER_ROLES } from '../../shared/constants/appConstants';
import { useAppTheme } from '@/context/ThemeContext';
import logoImg from '../../assets/images/logo1.jpg';

const DRAWER_WIDTH = 260;
const DRAWER_COLLAPSED = 72;

// Navigation items per role
const getNavItems = (role, user) => {
  const common = [
    { label: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard' },
  ];

  const reportItems = [
    {
      label: 'Appraiser Attendance Report',
      icon: <AssessmentIcon />,
      path: '/reports/appraiser-attendance',
    },
  ];

  const makerItems = [
    ...common,
    {
      label: 'Appraiser Attendance',
      icon: <EventAvailableIcon />,
      path: '/appraiser-attendance',
    },
    ...reportItems,
  ];

  const checkerItems = [
    ...common,
    ...reportItems,
  ];

  const userLocationType = (user?.locationType || '').trim().toUpperCase();
  const isDO = userLocationType === 'DO' || userLocationType.includes('DO');

  const adminItems = [
    ...common,
    ...reportItems,
    ...(isDO ? [{ label: 'User Management', icon: <PeopleIcon />, path: '/admin/users' }] : []),
  ];

  switch (role) {
    case USER_ROLES.MAKER: return makerItems;
    case USER_ROLES.CHECKER: return checkerItems;
    case USER_ROLES.ADMIN: return adminItems;
    default: return common;
  }
};

export default function DashboardLayout() {
  const { COLORS, mode, toggleTheme } = useAppTheme();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const location = useLocation();
  const { auth, role, logout: authLogout } = useAuth();

  const [drawerOpen, setDrawerOpen] = useState(!isMobile);
  const [anchorEl, setAnchorEl] = useState(null);

  const navItems = getNavItems(role, auth?.user);


  const handleLogout = async () => {
    try {
      await logout();
    } catch (e) {
      // Ignore logout API errors
    }
    authLogout();
    navigate('/login');
  };

  const drawerWidth = drawerOpen ? DRAWER_WIDTH : DRAWER_COLLAPSED;

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Logo Section */}
      <Box sx={{
        p: 2,
        display: 'flex',
        alignItems: 'center',
        justifyContent: drawerOpen ? 'space-between' : 'center',
        minHeight: 64,
      }}>
        {drawerOpen && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box 
              component="img" 
              src={logoImg} 
              alt="Logo" 
              sx={{ height: 32, objectFit: 'contain' }} 
            />
            <Typography variant="subtitle1" sx={{
              fontWeight: 700,
              color: COLORS.primary,
              fontSize: '0.95rem',
              lineHeight: 1.2,
            }}>
              GOLD LOAN<br />
              <Typography component="span" sx={{ fontSize: '0.7rem', color: COLORS.textMuted, fontWeight: 400 }}>
                Management Portal
              </Typography>
            </Typography>
          </Box>
        )}
        <IconButton onClick={() => setDrawerOpen(!drawerOpen)} size="small">
          {drawerOpen ? <ChevronLeftIcon /> : <MenuIcon />}
        </IconButton>
      </Box>

      <Divider />

      {/* Navigation */}
      <List sx={{ flex: 1, px: 1, pt: 1 }}>
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
              <Tooltip title={!drawerOpen ? item.label : ''} placement="right">
                <ListItemButton
                  onClick={() => {
                    navigate(item.path);
                    if (isMobile) setDrawerOpen(false);
                  }}
                  sx={{
                    borderRadius: 2,
                    minHeight: 44,
                    px: drawerOpen ? 2 : 1.5,
                    justifyContent: drawerOpen ? 'initial' : 'center',
                    backgroundColor: isActive ? `${COLORS.primary}0D` : 'transparent',
                    borderLeft: isActive ? `3px solid ${COLORS.primary}` : '3px solid transparent',
                    '&:hover': {
                      backgroundColor: `${COLORS.primary}08`,
                    },
                  }}
                >
                  <ListItemIcon sx={{
                    minWidth: 0,
                    mr: drawerOpen ? 2 : 0,
                    justifyContent: 'center',
                    color: isActive ? COLORS.primary : COLORS.textSecondary,
                  }}>
                    {item.icon}
                  </ListItemIcon>
                  {drawerOpen && (
                    <ListItemText
                      primary={item.label}
                      primaryTypographyProps={{
                        fontSize: '0.875rem',
                        fontWeight: isActive ? 600 : 400,
                        color: isActive ? COLORS.primary : COLORS.textPrimary,
                      }}
                    />
                  )}
                </ListItemButton>
              </Tooltip>
            </ListItem>
          );
        })}
      </List>

      {/* User Info at Bottom */}
      {drawerOpen && (
        <Box sx={{ p: 2, borderTop: `1px solid ${COLORS.border}` }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Avatar sx={{ width: 36, height: 36, bgcolor: COLORS.primary, fontSize: '0.85rem' }}>
              {auth?.user?.employeeName?.charAt(0) || 'U'}
            </Avatar>
            <Box sx={{ overflow: 'hidden' }}>
              <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.8rem' }} noWrap>
                {auth?.user?.employeeName || 'User'}
              </Typography>
              <Typography variant="caption" sx={{ color: COLORS.textMuted, fontSize: '0.7rem' }}>
                {role} • {auth?.user?.pfId}
              </Typography>
            </Box>
          </Box>
        </Box>
      )}
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', height: '100vh', overflow: 'hidden', bgcolor: COLORS.background }}>
      {/* Sidebar */}
      <Drawer
        variant={isMobile ? 'temporary' : 'permanent'}
        open={isMobile ? drawerOpen : true}
        onClose={() => setDrawerOpen(false)}
        sx={{
          width: isMobile ? DRAWER_WIDTH : drawerWidth,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: isMobile ? DRAWER_WIDTH : drawerWidth,
            boxSizing: 'border-box',
            transition: 'width 0.2s ease',
            overflowX: 'hidden',
            bgcolor: COLORS.surface,
            border: 'none',
            borderRight: `1px solid ${COLORS.border}`,
          },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Main Content Area */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Top Bar */}
        <AppBar
          position="static"
          sx={{
            bgcolor: COLORS.surface,
            color: COLORS.textPrimary,
            border: 'none',
            borderBottom: mode === 'dark' ? `1px solid rgba(66, 245, 135, 0.4)` : `1px solid ${COLORS.border}`,
            boxShadow: mode === 'dark' ? `0px 4px 15px rgba(66, 245, 135, 0.15)` : '0 1px 3px rgba(0,0,0,0.04)',
            m: 0,
            borderRadius: 0,
            width: '100%',
          }}
        >
          <Toolbar sx={{ justifyContent: 'space-between', minHeight: '56px !important' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              {isMobile && (
                <IconButton onClick={() => setDrawerOpen(true)} edge="start" sx={{ mr: 1 }}>
                  <MenuIcon />
                </IconButton>
              )}
              <Box 
                component="img" 
                src={logoImg} 
                alt="Logo" 
                sx={{ height: 32, objectFit: 'contain' }} 
              />
              <Typography variant="h6" sx={{ fontSize: { xs: '0.9rem', sm: '1rem' }, fontWeight: 600, color: COLORS.textPrimary }}>
                Gold Loan Management Portal
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Tooltip title={`Switch to ${mode === 'light' ? 'Neon Dark' : 'Light'} Mode`}>
                <IconButton onClick={toggleTheme} size="small" sx={{ color: COLORS.textPrimary, mr: 1 }}>
                  {mode === 'light' ? <DarkModeIcon /> : <LightModeIcon />}
                </IconButton>
              </Tooltip>

              <Tooltip title="Account">
                <IconButton onClick={(e) => setAnchorEl(e.currentTarget)} size="small">
                  <Avatar sx={{ width: 34, height: 34, bgcolor: COLORS.primary, fontSize: '0.85rem' }}>
                    {auth?.user?.employeeName?.charAt(0) || 'U'}
                  </Avatar>
                </IconButton>
              </Tooltip>

              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={() => setAnchorEl(null)}
                PaperProps={{ sx: { width: 220, mt: 1 } }}
              >
                <Box sx={{ px: 2, py: 1.5 }}>
                  <Typography variant="body2" fontWeight={600}>
                    {auth?.user?.employeeName}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {role} • PF: {auth?.user?.pfId}
                  </Typography>
                </Box>
                <Divider />
                <MenuItem onClick={handleLogout} sx={{ color: COLORS.error }}>
                  <ListItemIcon><LogoutIcon fontSize="small" sx={{ color: COLORS.error }} /></ListItemIcon>
                  Logout
                </MenuItem>
              </Menu>
            </Box>
          </Toolbar>
        </AppBar>

        {/* Page Content */}
        <Box
          component="main"
          sx={{
            flex: 1,
            overflow: 'auto',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Box sx={{ p: { xs: 2, md: 3 }, flex: 1, display: 'flex', flexDirection: 'column' }}>
            <Outlet />
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
