import React from 'react';
import {
  Box,
  Button,
  CircularProgress,
  Grid,
  MenuItem,
  Paper,
  TextField,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';

import { useAppTheme } from '../../../context/ThemeContext';
import { FINANCIAL_YEAR_MONTHS } from '../constants/attendanceConstants';

export default function AttendanceReportFilters({
  financialYears,
  loadingFY,
  financialYear,
  month,
  onFinancialYearChange,
  onMonthChange,
  onSearch,
  searching,
  validationErrors,
}) {
  const { COLORS } = useAppTheme();

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch();
  };

  return (
    <Paper
      elevation={0}
      component="form"
      onSubmit={handleSubmit}
      noValidate
      sx={{
        p: 2.5,
        mb: 3,
        borderRadius: 2,
        border: `1px solid ${COLORS.border}`,
        bgcolor: COLORS.surface,
      }}
    >
      <Grid container spacing={2} alignItems="flex-start">
        <Grid item xs={12} sm={5} md={4}>
          <TextField
            select
            fullWidth
            size="small"
            label="Financial Year"
            required
            value={financialYear}
            onChange={(e) => onFinancialYearChange(e.target.value)}
            disabled={loadingFY || searching}
            error={Boolean(validationErrors.financialYear)}
            helperText={validationErrors.financialYear || ' '}
            InputLabelProps={{ shrink: true }}
          >
            <MenuItem value="" disabled>
              <em>Select Financial Year</em>
            </MenuItem>
            {financialYears.map((fy) => (
              <MenuItem key={fy.value} value={fy.value}>
                {fy.label}
              </MenuItem>
            ))}
          </TextField>
        </Grid>

        <Grid item xs={12} sm={5} md={4}>
          <TextField
            select
            fullWidth
            size="small"
            label="Month"
            required
            value={month}
            onChange={(e) => onMonthChange(e.target.value)}
            disabled={searching}
            error={Boolean(validationErrors.month)}
            helperText={validationErrors.month || ' '}
            InputLabelProps={{ shrink: true }}
          >
            <MenuItem value="" disabled>
              <em>Select Month</em>
            </MenuItem>
            {FINANCIAL_YEAR_MONTHS.map((m) => (
              <MenuItem key={m.value} value={m.value}>
                {m.label}
              </MenuItem>
            ))}
          </TextField>
        </Grid>

        <Grid item xs={12} sm={2} md={4}>
          <Box sx={{ display: 'flex', alignItems: 'center', height: 40 }}>
            <Button
              type="submit"
              variant="contained"
              disabled={searching || loadingFY}
              startIcon={
                searching ? (
                  <CircularProgress size={18} color="inherit" />
                ) : (
                  <SearchIcon />
                )
              }
              sx={{ minWidth: 130 }}
            >
              {searching ? 'Searching...' : 'Search'}
            </Button>
          </Box>
        </Grid>
      </Grid>
    </Paper>
  );
}
