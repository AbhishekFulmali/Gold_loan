import React from 'react';
import { TextField } from '@mui/material';
import { useFormikContext } from 'formik';

/**
 * FormInput — Formik-connected MUI TextField (Formik Optional)
 * Usage (Formik): <FormInput name="cif_number" label="CIF Number" required />
 * Usage (Plain): <FormInput name="cif_number" label="CIF Number" value={val} onChange={setVal} required />
 */
export default function FormInput({ name, label, type = 'text', required = false, disabled = false, value, onChange, ...props }) {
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
      type={type}
      required={required}
      disabled={disabled}
      {...errorProps}
      fullWidth
      size="small"
      variant="outlined"
      InputLabelProps={{ shrink: true }}
    />
  );
}
