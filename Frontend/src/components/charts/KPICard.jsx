import React from 'react';
import { Card, CardContent, Typography, Box, Avatar } from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import { useAppTheme } from '@/context/ThemeContext';

/**
 * KPICard — dashboard statistics card with icon, value, and label.
 * Usage: <KPICard title="Total Accounts" value={42} icon={<AccountIcon />} color="#1B2A4A" />
 */
export default function KPICard({ title, value, icon, color = COLORS.primary, subtitle, onClick }) {
  const { COLORS } = useAppTheme();
  return (
    <Card
      sx={{
        height: '100%',
        cursor: onClick ? 'pointer' : 'default',
        '&:hover': onClick ? { transform: 'translateY(-4px)', boxShadow: '0 8px 25px rgba(0,0,0,0.1)' } : {},
        transition: 'all 0.25s ease',
      }}
      onClick={onClick}
    >
      <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box>
            <Typography variant="subtitle2" sx={{ color: COLORS.textMuted, mb: 0.5, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {title}
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 700, color: COLORS.textPrimary, lineHeight: 1.2 }}>
              {typeof value === 'number' ? value.toLocaleString('en-IN') : value}
            </Typography>
            {subtitle && (
              <Typography variant="caption" sx={{ color: COLORS.textMuted, mt: 0.5, display: 'block' }}>
                {subtitle}
              </Typography>
            )}
          </Box>
          <Avatar sx={{
            bgcolor: `${color}15`,
            color: color,
            width: 48,
            height: 48,
          }}>
            {icon}
          </Avatar>
        </Box>
      </CardContent>
    </Card>
  );
}
