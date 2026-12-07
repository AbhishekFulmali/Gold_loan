import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  Grid,
  InputAdornment,
  Paper,
  Skeleton,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import PeopleOutlineIcon from '@mui/icons-material/PeopleOutline';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import HistoryIcon from '@mui/icons-material/History';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import dayjs from 'dayjs';

import PageHeader from '../../../components/common/PageHeader';
import { useAuth } from '../../../context/AuthContext';
import { useNotification } from '../../../context/NotificationContext';
import { useAppTheme } from '../../../context/ThemeContext';
import { hexToRgba } from '../../../assets/styles/theme';
import { handleApiError } from '../../../shared/api/axiosInstance';
import AttendanceEntryForm from '../components/AttendanceEntryForm';
import {
  getBranchAppraisers,
  listBranchAttendance,
  submitAppraiserAttendance,
} from '../services/appraiserAttendanceService';

function KpiSummaryCard({ title, value, badgeText, badgeColor, loading }) {
  const { COLORS } = useAppTheme();
  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        borderRadius: 3,
        border: `1px solid ${COLORS.border}`,
        bgcolor: COLORS.surface,
        height: '100%',
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
        <Typography variant="body2" sx={{ color: COLORS.textMuted, fontWeight: 500 }}>
          {title}
        </Typography>
        <InfoOutlinedIcon sx={{ fontSize: 18, color: COLORS.primary }} />
      </Box>
      {loading ? (
        <Skeleton width={60} height={40} />
      ) : (
        <Typography variant="h4" sx={{ fontWeight: 700, color: COLORS.textPrimary, mb: 1 }}>
          {value}
        </Typography>
      )}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Chip
          label={badgeText}
          size="small"
          sx={{
            height: 22,
            fontSize: '0.72rem',
            fontWeight: 600,
            bgcolor: hexToRgba(badgeColor, 0.12),
            color: badgeColor,
          }}
        />
      </Box>
    </Paper>
  );
}

export default function AppraiserAttendancePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showSuccess, showError } = useNotification();
  const { COLORS } = useAppTheme();

  const [activeTab, setActiveTab] = useState(0);
  const [appraisers, setAppraisers] = useState([]);
  const [recentRecords, setRecentRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const branchLabel = user?.branchName
    ? `${user.branchName} (${user.branchId || '-'})`
    : `Branch ${user?.branchId || '-'}`;

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError('');
      const [appraiserData, attendanceData] = await Promise.all([
        getBranchAppraisers(),
        listBranchAttendance(100),
      ]);
      setAppraisers(Array.isArray(appraiserData) ? appraiserData : []);
      setRecentRecords(Array.isArray(attendanceData) ? attendanceData : []);
    } catch (err) {
      const msg = handleApiError(err);
      setLoadError(msg);
      showError(msg);
    } finally {
      setLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const todayStr = dayjs().format('YYYY-MM-DD');

  const todayMap = useMemo(() => {
    const map = {};
    recentRecords.forEach((rec) => {
      if (rec.attendance_date === todayStr) {
        map[rec.appraiser_id] = rec;
      }
    });
    return map;
  }, [recentRecords, todayStr]);

  const stats = useMemo(() => {
    const total = appraisers.length;
    let present = 0;
    let absent = 0;
    appraisers.forEach((a) => {
      const rec = todayMap[a.appraiser_id];
      if (rec?.attendance_status === 'Present') present += 1;
      else if (rec?.attendance_status === 'Absent') absent += 1;
    });
    return {
      total,
      present,
      absent,
      unmarked: Math.max(0, total - present - absent),
    };
  }, [appraisers, todayMap]);

  const filteredAppraisers = useMemo(() => {
    return appraisers.filter((app) => {
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        app.appraiser_name.toLowerCase().includes(q) ||
        app.appraiser_id.toLowerCase().includes(q);
      if (!matchesSearch) return false;

      const todayRec = todayMap[app.appraiser_id];
      if (statusFilter === 'PRESENT') return todayRec?.attendance_status === 'Present';
      if (statusFilter === 'ABSENT') return todayRec?.attendance_status === 'Absent';
      if (statusFilter === 'UNMARKED') return !todayRec;
      return true;
    });
  }, [appraisers, searchQuery, statusFilter, todayMap]);

  const handleSubmit = async (payload) => {
    try {
      await submitAppraiserAttendance(payload);
      showSuccess('Appraiser attendance saved successfully.');
      await fetchData();
      setActiveTab(0);
      return true;
    } catch (err) {
      showError(handleApiError(err));
      return false;
    }
  };

  return (
    <Box>
      <PageHeader
        title="Appraiser Attendance"
        subtitle={`Branch attendance workspace for ${branchLabel}`}
        action={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setActiveTab(1)}
            sx={{
              bgcolor: COLORS.primary,
              '&:hover': { bgcolor: COLORS.primaryDark },
              borderRadius: 2,
              textTransform: 'none',
              fontWeight: 600,
              px: 2.5,
            }}
          >
            Mark Attendance
          </Button>
        }
      />

      {loadError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {loadError}
        </Alert>
      )}

      {/* Top KPI Summary Cards */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <KpiSummaryCard
            title="Total Appraisers"
            value={stats.total}
            badgeText="Active in branch"
            badgeColor={COLORS.info}
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KpiSummaryCard
            title="Present Today"
            value={stats.present}
            badgeText={dayjs().format('DD/MM/YYYY')}
            badgeColor={COLORS.success}
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KpiSummaryCard
            title="Absent Today"
            value={stats.absent}
            badgeText="Week off / Holiday / Others"
            badgeColor={COLORS.error}
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KpiSummaryCard
            title="Pending Today"
            value={stats.unmarked}
            badgeText="Yet to mark"
            badgeColor={COLORS.warning}
            loading={loading}
          />
        </Grid>
      </Grid>

      {/* Inner Tabs */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: 3,
          border: `1px solid ${COLORS.border}`,
          bgcolor: COLORS.surface,
          overflow: 'hidden',
        }}
      >
        <Box sx={{ borderBottom: `1px solid ${COLORS.border}`, px: 2 }}>
          <Tabs
            value={activeTab}
            onChange={(_, val) => setActiveTab(val)}
            TabIndicatorProps={{ style: { backgroundColor: COLORS.primary } }}
          >
            <Tab
              icon={<PeopleOutlineIcon fontSize="small" />}
              iconPosition="start"
              label="Appraiser List"
              sx={{ textTransform: 'none', fontWeight: 600 }}
            />
            <Tab
              icon={<EventAvailableIcon fontSize="small" />}
              iconPosition="start"
              label="Mark Attendance"
              sx={{ textTransform: 'none', fontWeight: 600 }}
            />
            <Tab
              icon={<HistoryIcon fontSize="small" />}
              iconPosition="start"
              label="Recent Logs"
              sx={{ textTransform: 'none', fontWeight: 600 }}
            />
          </Tabs>
        </Box>

        {/* Tab 0: Appraiser List (Image 1 style) */}
        {activeTab === 0 && (
          <Box sx={{ p: 2.5 }}>
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 1.5,
                alignItems: 'center',
                justifyContent: 'space-between',
                mb: 2.5,
              }}
            >
              <TextField
                size="small"
                placeholder="Search appraiser name or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                sx={{ minWidth: 260 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" sx={{ color: COLORS.textMuted }} />
                    </InputAdornment>
                  ),
                }}
              />

              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {[
                  { key: 'ALL', label: 'All' },
                  { key: 'PRESENT', label: 'Present Today' },
                  { key: 'ABSENT', label: 'Absent Today' },
                  { key: 'UNMARKED', label: 'Pending' },
                ].map((f) => (
                  <Chip
                    key={f.key}
                    label={f.label}
                    clickable
                    onClick={() => setStatusFilter(f.key)}
                    sx={{
                      fontWeight: 600,
                      bgcolor:
                        statusFilter === f.key
                          ? hexToRgba(COLORS.primary, 0.14)
                          : COLORS.surfaceElevated,
                      color:
                        statusFilter === f.key ? COLORS.primary : COLORS.textSecondary,
                      border: `1px solid ${
                        statusFilter === f.key ? COLORS.primary : COLORS.border
                      }`,
                    }}
                  />
                ))}
              </Box>
            </Box>

            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: COLORS.surfaceElevated }}>
                    <TableCell sx={{ fontWeight: 700 }}>Appraiser</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Appraiser ID</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Branch</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Today&apos;s Status</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Entry Time</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>
                      Profile
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredAppraisers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center" sx={{ py: 4, color: COLORS.textMuted }}>
                        {loading
                          ? 'Loading appraisers...'
                          : 'No appraisers match the selected filter.'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredAppraisers.map((app) => {
                      const rec = todayMap[app.appraiser_id];
                      const status = rec?.attendance_status || 'Pending';
                      const statusColor =
                        status === 'Present'
                          ? COLORS.success
                          : status === 'Absent'
                          ? COLORS.error
                          : COLORS.warning;

                      return (
                        <TableRow
                          key={app.appraiser_id}
                          hover
                          onClick={() =>
                            navigate(`/appraiser-attendance/${encodeURIComponent(app.appraiser_id)}`)
                          }
                          sx={{ cursor: 'pointer' }}
                        >
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                              <Avatar
                                sx={{
                                  width: 32,
                                  height: 32,
                                  fontSize: '0.85rem',
                                  fontWeight: 700,
                                  bgcolor: hexToRgba(COLORS.primary, 0.15),
                                  color: COLORS.primary,
                                }}
                              >
                                {app.appraiser_name?.charAt(0) || 'A'}
                              </Avatar>
                              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                {app.appraiser_name}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>{app.appraiser_id}</TableCell>
                          <TableCell>{branchLabel}</TableCell>
                          <TableCell>
                            <Chip
                              label={status}
                              size="small"
                              sx={{
                                fontWeight: 600,
                                bgcolor: hexToRgba(statusColor, 0.12),
                                color: statusColor,
                              }}
                            />
                          </TableCell>
                          <TableCell>{rec?.entry_time || '—'}</TableCell>
                          <TableCell align="right">
                            <Button
                              size="small"
                              endIcon={<ArrowForwardIosIcon sx={{ fontSize: 12 }} />}
                              sx={{ textTransform: 'none', color: COLORS.primary, fontWeight: 600 }}
                            >
                              View Profile
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}

        {/* Tab 1: Mark Attendance Form */}
        {activeTab === 1 && (
          <Box sx={{ p: 2.5 }}>
            <AttendanceEntryForm
              branchLabel={branchLabel}
              appraisers={appraisers}
              loadingAppraisers={loading}
              onSubmit={handleSubmit}
            />
          </Box>
        )}

        {/* Tab 2: Recent Attendance Logs */}
        {activeTab === 2 && (
          <Box sx={{ p: 2.5 }}>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: COLORS.surfaceElevated }}>
                    <TableCell sx={{ fontWeight: 700 }}>Appraiser ID</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Appraiser Name</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Attendance Date</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Entry Time</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Absence Reason</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {recentRecords.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center" sx={{ py: 4, color: COLORS.textMuted }}>
                        No recent attendance records found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    recentRecords.map((rec) => {
                      const isPresent = rec.attendance_status === 'Present';
                      return (
                        <TableRow
                          key={rec.id}
                          hover
                          onClick={() =>
                            navigate(`/appraiser-attendance/${encodeURIComponent(rec.appraiser_id)}`)
                          }
                          sx={{ cursor: 'pointer' }}
                        >
                          <TableCell>{rec.appraiser_id}</TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>
                            {rec.appraiser_name || '—'}
                          </TableCell>
                          <TableCell>
                            {dayjs(rec.attendance_date).format('DD/MM/YYYY')}
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={rec.attendance_status}
                              size="small"
                              sx={{
                                fontWeight: 600,
                                bgcolor: hexToRgba(
                                  isPresent ? COLORS.success : COLORS.error,
                                  0.12
                                ),
                                color: isPresent ? COLORS.success : COLORS.error,
                              }}
                            />
                          </TableCell>
                          <TableCell>{rec.entry_time || '—'}</TableCell>
                          <TableCell>{rec.absence_reason || '—'}</TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}
      </Paper>
    </Box>
  );
}
