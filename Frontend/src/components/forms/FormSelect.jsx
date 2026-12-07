import React from 'react';
import { TextField, MenuItem } from '@mui/material';
import { useFormikContext } from 'formik';

/**
 * FormSelect — Formik-connected MUI Select (Formik Optional).
 * Usage (Formik): <FormSelect name="ots_flag" label="OTS" options={[{value:'Y',label:'Yes'}]} />
 * Usage (Plain): <FormSelect name="ots_flag" label="OTS" options={opts} value={val} onChange={setVal} />
 */
export default function FormSelect({ name, label, options = [], required = false, disabled = false, value, onChange, ...props }) {
  const formik = useFormikContext();

  let fieldProps = { name, value, onChange };
  let errorProps = { helperText: props.helperText || ' ' };

  if (formik) {
    const field = formik.getFieldProps(name);
    const meta = formik.getFieldMeta(name);
    const hasError = meta.touched && Boolean(meta.error);
    
    fieldProps = field;
    errorProps = {
      error: hasError,
      helperText: hasError ? meta.error : props.helperText || ' '
    };
  }

  return (
    <TextField
      {...fieldProps}
      {...props}
      select
      label={label}
      required={required}
      disabled={disabled}
      {...errorProps}
      fullWidth
      size="small"
      variant="outlined"
      InputLabelProps={{ shrink: true }}
    >
      <MenuItem value="" disabled>
        <em>Select {label}</em>
      </MenuItem>
      {options.map((opt) => (
        <MenuItem key={opt.value} value={opt.value}>
          {opt.label}
        </MenuItem>
      ))}
    </TextField>
  );
}
