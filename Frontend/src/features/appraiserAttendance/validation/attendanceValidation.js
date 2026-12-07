import * as Yup from 'yup';
import dayjs from 'dayjs';
import { ATTENDANCE_STATUS, ABSENCE_REASON_OPTIONS } from '../constants/attendanceConstants';

const ALLOWED_ABSENCE_REASONS = ABSENCE_REASON_OPTIONS.map((opt) => opt.value);
const TIME_24H_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

export const attendanceValidationSchema = Yup.object().shape({
  appraiser_id: Yup.string().trim().required('Appraiser Name is required'),
  attendance_date: Yup.string()
    .required('Attendance Date is required')
    .test('valid-date', 'Invalid Attendance Date', (val) => {
      if (!val) return false;
      return dayjs(val, 'YYYY-MM-DD', true).isValid();
    })
    .test('not-future', 'Attendance Date cannot be in the future', (val) => {
      if (!val) return false;
      const parsed = dayjs(val, 'YYYY-MM-DD', true);
      return parsed.isValid() && !parsed.isAfter(dayjs(), 'day');
    }),
  attendance_status: Yup.string()
    .oneOf([ATTENDANCE_STATUS.PRESENT, ATTENDANCE_STATUS.ABSENT], 'Invalid Attendance Status')
    .required('Attendance Status is required'),
  entry_time: Yup.string().when('attendance_status', {
    is: ATTENDANCE_STATUS.PRESENT,
    then: (schema) =>
      schema
        .required('Entry Time is required when Present')
        .matches(TIME_24H_REGEX, 'Entry Time must be in 24-hour HH:mm format'),
    otherwise: (schema) => schema.nullable().notRequired(),
  }),
  absence_reason: Yup.string().when('attendance_status', {
    is: ATTENDANCE_STATUS.ABSENT,
    then: (schema) =>
      schema
        .required('Absence Reason is required when Absent')
        .oneOf(ALLOWED_ABSENCE_REASONS, 'Select a valid Absence Reason'),
    otherwise: (schema) => schema.nullable().notRequired(),
  }),
});
