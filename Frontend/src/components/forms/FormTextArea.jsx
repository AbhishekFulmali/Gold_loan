import React from 'react';
import { TextField } from '@mui/material';
import { useFormikContext } from 'formik';

/**
 * FormTextArea — Formik-connected MUI multiline TextField (Formik Optional).
 * Usage (Formik): <FormTextArea name="remarks" label="Remarks" rows={3} />
 * Usage (Plain): <FormTextArea name="remarks" label="Remarks" rows={3} value={val} onChange={setVal} />
 */
export default function FormTextArea({ name, label, rows = 3, required = false, disabled = false, value, onChange, ...props }) {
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
      label={label}
      required={required}
      disabled={disabled}
      multiline
      rows={rows}
      {...errorProps}
      fullWidth
      size="small"
      variant="outlined"
      InputLabelProps={{ shrink: true }}
    />
  );
}
