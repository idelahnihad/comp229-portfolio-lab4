import { TextField } from '@mui/material';
import { Controller } from 'react-hook-form';

export default function FormTextField({ name, control, label, rules, type = 'text', multiline = false, rows, autoComplete }) {
  return (
    <Controller
      name={name}
      control={control}
      rules={rules}
      render={({ field, fieldState }) => (
        <TextField
          {...field}
          value={field.value ?? ''}
          fullWidth
          label={label}
          type={type}
          multiline={multiline}
          rows={rows}
          autoComplete={autoComplete}
          error={Boolean(fieldState.error)}
          helperText={fieldState.error?.message || ' '}
          InputLabelProps={type === 'date' ? { shrink: true } : undefined}
        />
      )}
    />
  );
}
