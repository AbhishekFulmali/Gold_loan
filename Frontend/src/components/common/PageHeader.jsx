import React from 'react';
import { Box, Typography, Breadcrumbs, Link, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';

/**
 * PageHeader — page title with breadcrumb and optional action button.
 * Usage: <PageHeader title="Accounts" breadcrumbs={[{label:'Dashboard',path:'/dashboard'}]} action={{label:'Create',onClick:fn}} />
 */
export default function PageHeader({ title, subtitle, breadcrumbs = [], action, children }) {
  const navigate = useNavigate();

  return (
    <Box sx={{ mb: 3 }}>
      {breadcrumbs.length > 0 && (
        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} sx={{ mb: 1 }}>
          {breadcrumbs.map((crumb, i) => (
            <Link
              key={i}
              underline="hover"
              color="text.primary"
              sx={{ cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600 }}
              onClick={() => crumb.path && navigate(crumb.path)}
            >
              {crumb.label}
            </Link>
          ))}
          <Typography color="text.primary" sx={{ fontSize: '0.8rem', fontWeight: 700 }}>
            {title}
          </Typography>
        </Breadcrumbs>
      )}

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h5" fontWeight={700}>{title}</Typography>
          {subtitle && (
            <Typography variant="body2" color="text.primary" sx={{ mt: 0.5, fontWeight: 600 }}>
              {subtitle}
            </Typography>
          )}
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {children}
          {action && (
            <Button
              variant="contained"
              startIcon={action.icon}
              onClick={action.onClick}
              size="medium"
            >
              {action.label}
            </Button>
          )}
        </Box>
      </Box>
    </Box>
  );
}
