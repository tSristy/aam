'use client';

import { Autocomplete, Box, Checkbox, Chip, FormControlLabel, FormHelperText, MenuItem, Stack, Switch, TextField, Typography } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import { tokens } from '../theme';

/** Label above the control — the convention used by every admin form. */
export function Field({ label, required, hint, error, children, htmlFor }) {
  return (
    <Box>
      {label && (
        <Typography component="label" htmlFor={htmlFor} variant="body2" sx={{ display: 'block', fontWeight: 600, mb: 0.75, color: tokens.text }}>
          {label}
          {required && <Box component="span" sx={{ color: 'error.main', ml: 0.25 }}>*</Box>}
        </Typography>
      )}
      {children}
      {(error || hint) && <FormHelperText error={Boolean(error)} sx={{ mt: 0.5 }}>{error || hint}</FormHelperText>}
    </Box>
  );
}

export function TextInput({ label, required, hint, error, id, ...props }) {
  const inputId = id || `f-${label?.toString().toLowerCase().replace(/\W+/g, '-')}`;
  return (
    <Field label={label} required={required} hint={hint} error={error} htmlFor={inputId}>
      <TextField id={inputId} fullWidth error={Boolean(error)} {...props} />
    </Field>
  );
}

export function SelectInput({ label, required, hint, error, options, placeholder = 'Select…', value, onChange, id, ...props }) {
  const inputId = id || `f-${label?.toString().toLowerCase().replace(/\W+/g, '-')}`;
  return (
    <Field label={label} required={required} hint={hint} error={error} htmlFor={inputId}>
      <TextField
        id={inputId}
        select
        fullWidth
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        error={Boolean(error)}
        SelectProps={{
          displayEmpty: true,
          renderValue: (selected) =>
            selected ? options.find((o) => (o.value ?? o) === selected)?.label ?? selected : <Box component="span" sx={{ color: '#9aa0a8' }}>{placeholder}</Box>
        }}
        {...props}
      >
        {options.map((o) => {
          const v = o.value ?? o;
          return <MenuItem key={v} value={v}>{o.label ?? o}</MenuItem>;
        })}
      </TextField>
    </Field>
  );
}

/** Single value: pick a suggestion or type your own (writable dropdown). */
export function ComboInput({ label, required, hint, error, options, value, onChange, placeholder }) {
  return (
    <Field label={label} required={required} hint={hint} error={error}>
      <Autocomplete
        freeSolo
        options={options}
        value={value || ''}
        inputValue={value || ''}
        onInputChange={(_e, v) => onChange(v)}
        onChange={(_e, v) => onChange(v || '')}
        // No clear "x" icon: avoids the stray-x problem reported in the old form.
        disableClearable
        renderInput={(params) => <TextField {...params} placeholder={placeholder} error={Boolean(error)} inputProps={{ ...params.inputProps, 'aria-label': label }} />}
      />
    </Field>
  );
}

/** Multiple values from suggestions or typed (press Enter to add). */
export function TagsInput({ label, hint, error, options, value, onChange, placeholder = 'Type and press Enter' }) {
  return (
    <Field label={label} hint={hint} error={error}>
      <Autocomplete
        multiple
        freeSolo
        options={options.filter((o) => !value.includes(o))}
        value={value}
        onChange={(_e, v) => onChange([...new Set(v.map((s) => String(s).trim()).filter(Boolean))])}
        renderValue={(selected, getItemProps) =>
          selected.map((option, index) => {
            const { key, ...itemProps } = getItemProps({ index });
            return <Chip key={key} size="small" label={option} {...itemProps} sx={{ bgcolor: tokens.subtle }} />;
          })
        }
        renderInput={(params) => <TextField {...params} placeholder={value.length ? '' : placeholder} inputProps={{ ...params.inputProps, 'aria-label': label }} />}
      />
    </Field>
  );
}

/** Calendar date picker. Value and onChange use "YYYY-MM-DD" strings (or ''). */
export function DateInput({ label, required, hint, error, value, onChange, disabled, minDate, views, format = 'DD MMM YYYY', size, ariaLabel, clearable }) {
  return (
    <Field label={label} required={required} hint={hint} error={error}>
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <DatePicker
          value={value ? dayjs(value) : null}
          onChange={(d) => onChange(d && d.isValid() ? d.format('YYYY-MM-DD') : '')}
          disabled={disabled}
          minDate={minDate ? dayjs(minDate) : undefined}
          views={views}
          format={format}
          slotProps={{
            textField: { fullWidth: true, size, error: Boolean(error), inputProps: { 'aria-label': label || ariaLabel } },
            field: clearable ? { clearable: true } : undefined
          }}
        />
      </LocalizationProvider>
    </Field>
  );
}

export function SwitchRow({ label, description, checked, onChange, disabled }) {
  return (
    <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between" sx={{ p: 1.5, border: `1px solid ${tokens.border}`, borderRadius: 2.5, bgcolor: checked ? tokens.accentSoft : '#fff' }}>
      <Box>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>{label}</Typography>
        {description && <Typography variant="caption" color="text.secondary">{description}</Typography>}
      </Box>
      <Switch checked={checked} onChange={(e) => onChange(e.target.checked)} disabled={disabled} color="secondary" inputProps={{ 'aria-label': label }} />
    </Stack>
  );
}

export function CheckboxGroup({ label, hint, options, value, onChange }) {
  const toggle = (v) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
  return (
    <Field label={label} hint={hint}>
      <Stack spacing={1}>
        {options.map((o) => (
          <FormControlLabel
            key={o.value}
            control={<Checkbox checked={value.includes(o.value)} onChange={() => toggle(o.value)} color="secondary" />}
            label={
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>{o.label}</Typography>
                {o.description && <Typography variant="caption" color="text.secondary">{o.description}</Typography>}
              </Box>
            }
            sx={{ m: 0, p: 1, pr: 1.5, border: `1px solid ${tokens.border}`, borderRadius: 2.5, alignItems: 'center', bgcolor: value.includes(o.value) ? tokens.accentSoft : '#fff' }}
          />
        ))}
      </Stack>
    </Field>
  );
}

export function FormGrid({ children, columns = 2 }) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: `repeat(${columns}, minmax(0, 1fr))` }, gap: 2.25 }}>
      {children}
    </Box>
  );
}
