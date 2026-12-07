import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  Paper,
  Tab,
  Tabs,
  Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AddIcon from '@mui/icons-material/Add';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import CloseIcon from '@mui/icons-material/Close';
import dayjs from 'dayjs';

import { useAppTheme } from '../../../context/ThemeContext';
import { hexToRgba } from '../../../assets/styles/theme';
import { useNotification } from '../../../context/NotificationContext';
import { handleApiError } from '../../../shared/api/axiosInstance';
import AttendanceEntryForm from '../components/AttendanceEntryForm';
import {
  getAppraiserProfileHistory,
  submitAppraiserAttendance,
} from '../services/appraiserAttendanceService';

function TimelineCard({ record, COLORS }) {
  const isPresent = record.attendance_status === 'Present';
  const recDate = dayjs(record.attendance_date);
  const isToday = recDate.isSame(dayjs(), 'day');
  const dateLabel = isToday ? 'Today' : recDate.format('dddd, DD MMM YYYY');

  const barColor = isPresent
    ? COLORS.info
    : record.absence_reason === 'Week off'
    ? COLORS.warning
    : COLORS.error;

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        mb: 2,
        borderRadius: 3,
        border: `1px solid ${COLORS.border}`,
        bgcolor: COLORS.surface,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 1.5,
        }}
      >
        <Typography variant="subtitle1" sx={{ fontWeight: 700, color: COLORS.textPrimary }}>
          {dateLabel}
        </Typography>
        <Chip
          label={isPresent ? 'Present' : record.absence_reason || 'Absent'}
          size="small"
          sx={{
            fontWeight: 600,
            bgcolor: hexToRgba(isPresent ? COLORS.success : COLORS.error, 0.12),
            color: isPresent ? COLORS.success : COLORS.error,
          }}
        />
      </Box>

      <Grid container spacing={2} alignItems="center">
        <Grid item xs={12} sm={2}>
          <Typography variant="caption" sx={{ color: COLORS.textMuted, display: 'block' }}>
            Entry Time
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 700, color: COLORS.textPrimary }}>
            {record.entry_time || '—'}
          </Typography>
        </Grid>

        <Grid item xs={12} sm={8}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              mb: 0.5,
              px: 0.5,
            }}
          >
            {['09:00', '11:00', '13:00', '15:00', '17:00', '19:00', '21:00'].map(
              (t) => (
                <Typography
                  key={t}
                  variant="caption"
                  sx={{ color: COLORS.textMuted, fontSize: '0.7rem' }}
                >
                  {t}
                </Typography>
              )
            )}
          </Box>
          <Box
            sx={{
              height: 18,
              borderRadius: 1.5,
              bgcolor: COLORS.borderLight,
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <Box
              sx={{
                width: isPresent ? '78%' : '100%',
                height: '100%',
                bgcolor: barColor,
                borderRadius: 1.5,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Typography
                variant="caption"
                sx={{ color: '#FFFFFF', fontWeight: 600, fontSize: '0.7rem' }}
              >
                {isPresent
                  ? `Present (Entry ${record.entry_time || ''})`
                  : record.absence_reason || 'Absent'}
              </Typography>
            </Box>
          </Box>
        </Grid>

        <Grid item xs={12} sm={2} sx={{ textAlign: { sm: 'right' } }}>
          <Typography variant="caption" sx={{ color: COLORS.textMuted, display: 'block' }}>
            {isPresent ? 'Status' : 'Absence Reason'}
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 700, color: COLORS.textPrimary }}>
            {isPresent ? 'Marked' : record.absence_reason || '—'}
          </Typography>
        </Grid>
      </Grid>
    </Paper>
  );
}

export default function AppraiserProfilePage() {
  const { appraiserId } = useParams();
  const navigate = useNavigate();
  const { COLORS } = useAppTheme();
  const { showSuccess, showError } = useNotification();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState(0);
  const [openAddModal, setOpenAddModal] = useState(false);

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await getAppraiserProfileHistory(appraiserId);
      setProfile(data);
    } catch (err) {
      const msg = handleApiError(err);
      setError(msg);
      showError(msg);
    } finally {
      setLoading(false);
    }
  }, [appraiserId, showError]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleAddAttendance = async (payload) => {
    try {
      await submitAppraiserAttendance(payload);
      showSuccess('Appraiser attendance saved successfully.');
      setOpenAddModal(false);
      await fetchProfile();
      return true;
    } catch (err) {
      showError(handleApiError(err));
      return false;
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress sx={{ color: COLORS.primary }} />
      </Box>
    );
  }

  if (error || !profile) {
    return (
      <Box>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/appraiser-attendance')}
          sx={{ mb: 2, textTransform: 'none' }}
        >
          Back to Appraiser Attendance
        </Button>
        <Alert severity="error">{error || 'Appraiser profile not found.'}</Alert>
      </Box>
    );
  }

  const branchLabel = profile.branch_name
    ? `${profile.branch_name} (${profile.branch_id})`
    : `Branch ${profile.branch_id}`;

  const summaryItems = [
    { label: 'Total Marked', value: profile.summary.total_marked, color: COLORS.info },
    { label: 'Present Days', value: profile.summary.present_days, color: COLORS.success },
    { label: 'Absent Days', value: profile.summary.absent_days, color: COLORS.error },
    { label: 'Week off', value: profile.summary.week_off_days, color: COLORS.warning },
    { label: 'Holiday', value: profile.summary.holiday_days, color: COLORS.warning },
    { label: 'Others', value: profile.summary.other_absent_days, color: COLORS.textMuted },
  ];

  return (
    <Box>
      {/* Profile Header Card (Image 2 style) */}
      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          mb: 3,
          borderRadius: 3,
          border: `1px solid ${COLORS.border}`,
          bgcolor: COLORS.surface,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <IconButton
              onClick={() => navigate('/appraiser-attendance')}
              sx={{ border: `1px solid ${COLORS.border}` }}
            >
              <ArrowBackIcon fontSize="small" />
            </IconButton>

            <Avatar
              sx={{
                width: 48,
                height: 48,
                fontWeight: 700,
                bgcolor: hexToRgba(COLORS.primary, 0.15),
                color: COLORS.primary,
              }}
            >
              {profile.appraiser_name?.charAt(0) || 'A'}
            </Avatar>

            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, color: COLORS.textPrimary }}>
                  {profile.appraiser_name}
                </Typography>
                <Chip
                  label={profile.is_active === 'Y' ? 'Active' : 'Inactive'}
                  size="small"
                  sx={{
                    height: 20,
                    fontSize: '0.7rem',
                    fontWeight: 600,
                    bgcolor: hexToRgba(COLORS.success, 0.14),
                    color: COLORS.success,
                  }}
                />
              </Box>
              <Typography variant="caption" sx={{ color: COLORS.textMuted }}>
                Appraiser ID: <strong>#{profile.appraiser_id}</strong> &nbsp;|&nbsp; Branch:{' '}
                <strong>{branchLabel}</strong>
              </Typography>
            </Box>
          </Box>

          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setOpenAddModal(true)}
            sx={{
              bgcolor: COLORS.secondary,
              '&:hover': { bgcolor: COLORS.secondaryLight },
              borderRadius: 5,
              textTransform: 'none',
              fontWeight: 600,
              px: 2.5,
            }}
          >
            Add Attendance
          </Button>
        </Box>

        <Divider sx={{ my: 2 }} />

        <Tabs
          value={activeTab}
          onChange={(_, v) => setActiveTab(v)}
          TabIndicatorProps={{ style: { backgroundColor: COLORS.secondary } }}
        >
          <Tab
            icon={<AccessTimeIcon fontSize="small" />}
            iconPosition="start"
            label="Attendance Timeline"
            sx={{ textTransform: 'none', fontWeight: 600 }}
          />
          <Tab
            icon={<PersonOutlineIcon fontSize="small" />}
            iconPosition="start"
            label="Profile Information"
            sx={{ textTransform: 'none', fontWeight: 600 }}
          />
        </Tabs>
      </Paper>

      {activeTab === 0 && (
        <>
          {/* Summary Strip (Image 2 style) */}
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              mb: 3,
              borderRadius: 3,
              border: `1px solid ${COLORS.border}`,
              bgcolor: COLORS.surface,
            }}
          >
            <Grid container spacing={2}>
              {summaryItems.map((item) => (
                <Grid item xs={6} sm={4} md={2} key={item.label}>
                  <Typography variant="caption" sx={{ color: COLORS.textMuted, display: 'block' }}>
                    {item.label}
                  </Typography>
                  <Typography
                    variant="h5"
                    sx={{ fontWeight: 700, color: item.color, mt: 0.5 }}
                  >
                    {item.value}
                  </Typography>
                </Grid>
              ))}
            </Grid>
          </Paper>

          {/* Daily Timeline Cards */}
          {profile.records.length === 0 ? (
            <Alert severity="info">
              No attendance records found for this appraiser yet.
            </Alert>
          ) : (
            profile.records.map((rec) => (
              <TimelineCard key={rec.id} record={rec} COLORS={COLORS} />
            ))
          )}
        </>
      )}

      {activeTab === 1 && (
        <Paper
          elevation={0}
          sx={{
            p: 3,
            borderRadius: 3,
            border: `1px solid ${COLORS.border}`,
            bgcolor: COLORS.surface,
          }}
        >
          <Grid container spacing={2}>
            <Grid item xs={12} sm={4}>
              <Typography variant="caption" sx={{ color: COLORS.textMuted }}>
                Appraiser Name
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 600 }}>
                {profile.appraiser_name}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography variant="caption" sx={{ color: COLORS.textMuted }}>
                Appraiser ID
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 600 }}>
                {profile.appraiser_id}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography variant="caption" sx={{ color: COLORS.textMuted }}>
                Assigned Branch
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 600 }}>
                {branchLabel}
              </Typography>
            </Grid>
          </Grid>
        </Paper>
      )}

      {/* Add Attendance Modal */}
      <Dialog
        open={openAddModal}
        onClose={() => setOpenAddModal(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle
          sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
        >
          Add Attendance — {profile.appraiser_name}
          <IconButton onClick={() => setOpenAddModal(false)} size="small">
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 1 }}>
            <AttendanceEntryForm
              branchLabel={branchLabel}
              appraisers={[
                {
                  appraiser_id: profile.appraiser_id,
                  appraiser_name: profile.appraiser_name,
                  branch_id: profile.branch_id,
                },
              ]}
              loadingAppraisers={false}
              onSubmit={handleAddAttendance}
            />
          </Box>
        </DialogContent>
      </Dialog>
    </Box>
  );
}
