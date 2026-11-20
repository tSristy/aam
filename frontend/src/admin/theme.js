import { createTheme } from '@mui/material/styles';

// Admin design tokens — dark sidebar, clean white workspace, soft pastel cards
// (modelled on the supplied dashboard reference, adapted for AAM Foundation).
export const tokens = {
  sidebar: '#15171c',
  sidebarText: '#c4c8cf',
  sidebarMuted: '#7b8089',
  sidebarActive: 'rgba(255,255,255,0.08)',
  ink: '#15171c',
  text: '#1f2329',
  muted: '#6b7280',
  border: '#eceef2',
  borderStrong: '#dfe2e7',
  surface: '#ffffff',
  canvas: '#ffffff',
  subtle: '#f6f7f9',
  accent: '#3f8f2b', // AAMF green, slightly deeper than the public #76BA1B for contrast
  accentSoft: '#eef6ea',
  pastel: {
    peach: '#fdf1e7',
    mint: '#edf6ec',
    lavender: '#eef1fb',
    aqua: '#e9f5f3',
    rose: '#fbeff0'
  },
  radius: 14,
  inputHeight: 42
};

const fontFamily =
  '"Inter","Segoe UI",-apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,"Noto Sans Bengali",sans-serif';

export const adminTheme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: tokens.ink, contrastText: '#fff' },
    secondary: { main: tokens.accent, contrastText: '#fff' },
    success: { main: '#2e7d32' },
    error: { main: '#d93f3f' },
    warning: { main: '#c77700' },
    text: { primary: tokens.text, secondary: tokens.muted },
    divider: tokens.border,
    background: { default: tokens.canvas, paper: tokens.surface }
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily,
    fontSize: 14,
    h1: { fontSize: '1.6rem', fontWeight: 700, letterSpacing: '-0.01em' },
    h2: { fontSize: '1.25rem', fontWeight: 700 },
    h3: { fontSize: '1.05rem', fontWeight: 650 },
    subtitle2: { fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600 },
    body2: { fontSize: '.875rem' },
    caption: { fontSize: '.78rem' }
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: { body: { backgroundColor: tokens.canvas } }
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 10, minHeight: 40, paddingInline: 16 },
        sizeSmall: { minHeight: 32, paddingInline: 12 },
        outlined: { borderColor: tokens.borderStrong, color: tokens.text, '&:hover': { borderColor: tokens.ink, background: tokens.subtle } }
      }
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: { rounded: { borderRadius: tokens.radius } }
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          backgroundColor: '#fff',
          '& .MuiOutlinedInput-notchedOutline': { borderColor: tokens.borderStrong },
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#b9bec7' },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: tokens.ink, borderWidth: 1.5 }
        },
        input: { paddingTop: 10.5, paddingBottom: 10.5 },
        inputSizeSmall: { paddingTop: 8, paddingBottom: 8 },
        multiline: { paddingTop: 10.5, paddingBottom: 10.5 }
      }
    },
    MuiInputLabel: {
      styleOverrides: { root: { fontSize: '.9rem' } }
    },
    MuiFormHelperText: { styleOverrides: { root: { marginLeft: 2 } } },
    MuiChip: { styleOverrides: { root: { fontWeight: 600, borderRadius: 8 } } },
    MuiTableCell: {
      styleOverrides: {
        head: { color: tokens.muted, fontWeight: 600, fontSize: '.8rem', background: '#fff', borderBottom: `1px solid ${tokens.border}`, whiteSpace: 'nowrap' },
        body: { borderBottom: `1px solid ${tokens.border}`, fontSize: '.875rem' }
      }
    },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 16 } } },
    MuiTooltip: { styleOverrides: { tooltip: { backgroundColor: tokens.ink, fontSize: '.75rem' } } },
    MuiTab: { styleOverrides: { root: { textTransform: 'none', fontWeight: 600, minHeight: 44 } } }
  }
});
