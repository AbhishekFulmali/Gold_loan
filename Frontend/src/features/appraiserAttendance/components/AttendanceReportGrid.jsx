import React from 'react';
import { Box, Chip, Paper, Typography } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import dayjs from 'dayjs';

import { useAppTheme } from '../../../context/ThemeContext';
import { PAGINATION } from '../../../shared/constants/appConstants';
import { ATTENDANCE_STATUS } from '../constants/attendanceConstants';

export default function AttendanceReportGrid({ reportData, loading }) {
  const { COLORS } = useAppTheme();

  const isAllBranches = reportData?.branch_id === null || reportData?.branch_id === undefined;

  const columns = [
    ...(isAllBranches
      ? [
          {
            field: 'branch_name',
            headerName: 'Branch',
            flex: 1,
            minWidth: 170,
            sortable: false,
            valueGetter: (value, row) =>
              value ? `${value} (${row.branch_id})` : `Branch ${row.branch_id}`,
          },
        ]
      : []),
    {
      field: 'appraiser_id',
      headerName: 'Appraiser ID',
      width: 140,
      sortable: false,
    },
    {
      field: 'appraiser_name',
      headerName: 'Appraiser Name',
      flex: 1.2,
      minWidth: 180,
      sortable: false,
    },
    {
      field: 'attendance_date',
      headerName: 'Attendance Date',
      width: 150,
      sortable: false,
      valueFormatter: (value) =>
        value ? dayjs(value).format('DD/MM/YYYY') : '—',
    },
    {
      field: 'entry_time',
      headerName: 'Entry Time',
      width: 130,
      sortable: false,
      valueFormatter: (value) => (value ? value : '—'),
    },
    {
      field: 'attendance_status',
      headerName: 'Attendance Status',
      width: 160,
      sortable: false,
      renderCell: (params) => (
        <Chip
          label={params.value}
          size="small"
          color={params.value === ATTENDANCE_STATUS.PRESENT ? 'success' : 'error'}
          variant="outlined"
        />
      ),
    },
    {
      field: 'absence_reason',
      headerName: 'Absence Reason',
      flex: 1,
      minWidth: 160,
      sortable: false,
      valueFormatter: (value) => (value ? value : '—'),
    },
  ];

  const rows = reportData?.records || [];

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        borderRadius: 2,
        border: `1px solid ${COLORS.border}`,
        bgcolor: COLORS.surface,
      }}
    >
      {reportData && (
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 2,
            mb: 2,
            pb: 1.5,
            borderBottom: `1px solid ${COLORS.border}`,
          }}
        >
          <Typography variant="body2" sx={{ color: COLORS.textSecondary }}>
            <strong>Branch:</strong>{' '}
            {isAllBranches
              ? reportData.branch_name
              : `${reportData.branch_name} (${reportData.branch_id})`}
          </Typography>
          <Typography variant="body2" sx={{ color: COLORS.textSecondary }}>
            <strong>Financial Year:</strong> FY {reportData.financial_year}
          </Typography>
          <Typography variant="body2" sx={{ color: COLORS.textSecondary }}>
            <strong>Month:</strong> {reportData.month_name}
          </Typography>
          <Typography variant="body2" sx={{ color: COLORS.textSecondary }}>
            <strong>Total Records:</strong> {reportData.total_records}
          </Typography>
        </Box>
      )}

      <Box sx={{ width: '100%' }}>
        <DataGrid
          rows={rows}
          columns={columns}
          loading={loading}
          autoHeight
          disableRowSelectionOnClick
          initialState={{
            pagination: {
              paginationModel: { pageSize: PAGINATION.DEFAULT_PAGE_SIZE, page: 0 },
            },
          }}
          pageSizeOptions={PAGINATION.PAGE_SIZE_OPTIONS}
          localeText={{
            noRowsLabel: 'No attendance records found for the selected period',
          }}
          sx={{
            border: 'none',
            '& .MuiDataGrid-columnHeaders': {
              bgcolor: COLORS.background,
              fontWeight: 700,
            },
          }}
        />
      </Box>
    </Paper>
  );
}
