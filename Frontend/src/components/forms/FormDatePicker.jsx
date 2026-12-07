import React from 'react';
import { useFormikContext } from 'formik';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';

dayjs.extend(customParseFormat);

export default function FormDatePicker({ name, label, required = false, disabled = false, ...props }) {
  const formik = useFormikContext();

  if (!formik) {
    return null; // Fallback removed for simplicity
  }

  const field = formik.getFieldProps(name);
  const meta = formik.getFieldMeta(name);

  // Safely parse the value from Formik state (which should be 'YYYY-MM-DD' or empty string)
  const dateValue = field.value ? dayjs(field.value, 'YYYY-MM-DD') : null;
  const hasError = meta.touched && Boolean(meta.error);

  const handleChange = (newValue) => {
    // newValue is a Dayjs object from the DatePicker
    if (newValue && newValue.isValid()) {
      formik.setFieldValue(name, newValue.format('YYYY-MM-DD'));
    } else {
      formik.setFieldValue(name, '');
    }
    // Also mark as touched on change so validation runs immediately
    formik.setFieldTouched(name, true, false);
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <DatePicker
        label={label}
        value={dateValue}
        disabled={disabled}
        onChange={handleChange}
        format="DD-MM-YYYY"
        slotProps={{
          textField: {
            fullWidth: true,
            size: 'small',
            required,
            error: hasError,
            helperText: hasError ? meta.error : ' ',
            InputLabelProps: { shrink: true },
            onBlur: () => formik.setFieldTouched(name, true),
          },
        }}
        {...props}
      />
    </LocalizationProvider>
  );
}
