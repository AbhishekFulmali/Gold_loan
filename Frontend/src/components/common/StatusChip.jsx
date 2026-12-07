import React from 'react';
import { Chip } from '@mui/material';
import { STAGE_CONFIG } from '../../shared/constants/appConstants';

/**
 * StatusChip — color-coded workflow stage badge.
 * Usage: <StatusChip status="DRAFT" />
 */
export default function StatusChip({ status, size = 'small' }) {
  const config = STAGE_CONFIG[status] || { label: status, color: 'default' };

  return (
    <Chip
      label={config.label}
      color={config.color}
      variant="outlined"
      size={size}
      sx={{ fontWeight: 600, fontSize: '0.75rem' }}
    />
  );
}
