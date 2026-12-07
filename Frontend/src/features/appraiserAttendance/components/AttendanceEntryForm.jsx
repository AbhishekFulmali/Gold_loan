import React from 'react';
import { Formik, Form } from 'formik';
import {
  Box,
  Button,
  CircularProgress,
  FormControl,
  FormControlLabel,
  FormHelperText,
  FormLabel,
  Grid,
  Paper,
  Radio,
  RadioGroup,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import dayjs from 'dayjs';

import FormInput from '../../../components/forms/FormInput';
import FormSelect from '../../../components/forms/FormSelect';
import FormDatePicker from '../../../components/forms/FormDatePicker';
import { useAppTheme } from '../../../context/ThemeContext';
import {
  ABSENCE_REASON_OPTIONS,
  ATTENDANCE_STATUS,
  ATTENDANCE_STATUS_OPTIONS,
} from '../constants/attendanceConstants';
import { attendanceValidationSchema } from '../validation/attendanceValidation';

export default function AttendanceEntryForm({
  branchLabel,
  appraisers,
  loadingAppraisers,
  onSubmit,
}) {
  const { COLORS } = useAppTheme();

  const initialValues = {
    appraiser_id: '',
    attendance_date: dayjs().format('YYYY-MM-DD'),
    attendance_status: ATTENDANCE_STATUS.PRESENT,
    entry_time: '',
    absence_reason: '',
  };

  const appraiserOptions = appraisers.map((item) => ({
    value: item.appraiser_id,
    label: `${item.appraiser_name} (${item.appraiser_id})`,
  }));

  return (
    <Paper
      elevation={0}
      sx={{
        p: 3,
        borderRadius: 2,
        border: `1px solid ${COLORS.border}`,
        bgcolor: COLORS.surface,
      }}
    >
      <Formik
        initialValues={initialValues}
        validationSchema={attendanceValidationSchema}
        onSubmit={async (values, { setSubmitting, resetForm }) => {
          const payload = {
            appraiser_id: values.appraiser_id,
            attendance_date: values.attendance_date,
            attendance_status: values.attendance_status,
            entry_time:
              values.attendance_status === ATTENDANCE_STATUS.PRESENT
                ? values.entry_time
                : null,
            absence_reason:
              values.attendance_status === ATTENDANCE_STATUS.ABSENT
                ? values.absence_reason
                : null,
          };

          try {
            const success = await onSubmit(payload);
            if (success) {
              resetForm({ values: initialValues });
            }
          } finally {
            setSubmitting(false);
          }
        }}
      >
        {({ values, errors, touched, isSubmitting, setFieldValue }) => {
          const isPresent = values.attendance_status === ATTENDANCE_STATUS.PRESENT;
          const isAbsent = values.attendance_status === ATTENDANCE_STATUS.ABSENT;

          const handleStatusChange = (event) => {
            const nextStatus = event.target.value;
            setFieldValue('attendance_status', nextStatus);
            // Clear previously selected conditional values whenever status changes
            setFieldValue('entry_time', '', false);
            setFieldValue('absence_reason', '', false);
          };

          return (
            <Form noValidate>
              <Grid container spacing={2.5}>
                <Grid item xs={12} md={6}>
                  <FormInput
                    name="branch_display"
                    label="Branch"
                    value={branchLabel}
                    disabled
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormSelect
                    name="appraiser_id"
                    label="Appraiser Name"
                    options={appraiserOptions}
                    required
                    disabled={loadingAppraisers || isSubmitting}
                    helperText={
                      loadingAppraisers ? 'Loading branch appraisers...' : ' '
                    }
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormDatePicker
                    name="attendance_date"
                    label="Attendance Date"
                    required
                    disabled={isSubmitting}
                    format="DD/MM/YYYY"
                    disableFuture
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControl
                    component="fieldset"
                    error={
                      touched.attendance_status && Boolean(errors.attendance_status)
                    }
                    disabled={isSubmitting}
                  >
                    <FormLabel component="legend" required sx={{ fontSize: '0.85rem' }}>
                      Attendance Status
                    </FormLabel>
                    <RadioGroup
                      row
                      name="attendance_status"
                      value={values.attendance_status}
                      onChange={handleStatusChange}
                    >
                      {ATTENDANCE_STATUS_OPTIONS.map((opt) => (
                        <FormControlLabel
                          key={opt.value}
                          value={opt.value}
                          control={<Radio size="small" />}
                          label={opt.label}
                        />
                      ))}
                    </RadioGroup>
                    <FormHelperText>
                      {touched.attendance_status && errors.attendance_status
                        ? errors.attendance_status
                        : ' '}
                    </FormHelperText>
                  </FormControl>
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormInput
                    name="entry_time"
                    label="Entry Time (HH:mm)"
                    type="time"
                    required={isPresent}
                    disabled={!isPresent || isSubmitting}
                    inputProps={{ step: 60 }}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormSelect
                    name="absence_reason"
                    label="Absence Reason"
                    options={ABSENCE_REASON_OPTIONS}
                    required={isAbsent}
                    disabled={!isAbsent || isSubmitting}
                  />
                </Grid>

                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
                    <Button
                      type="submit"
                      variant="contained"
                      disabled={isSubmitting || loadingAppraisers}
                      startIcon={
                        isSubmitting ? (
                          <CircularProgress size={18} color="inherit" />
                        ) : (
                          <SaveIcon />
                        )
                      }
                      sx={{ minWidth: 160 }}
                    >
                      {isSubmitting ? 'Submitting...' : 'Submit Attendance'}
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </Form>
          );
        }}
      </Formik>
    </Paper>
  );
}
