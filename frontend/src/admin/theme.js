import { createTheme } from '@mui/material/styles';

// Admin design tokens: navy sidebar and blue accent, matching the public
// website (src/styles/site.css), on a light slate workspace.
export const tokens = {
  sidebar: '#091E3A',
  sidebarText: '#C7D2E3',
  sidebarMuted: '#8A9BB8',
  sidebarActive: 'rgba(255,255,255,0.09)',
  sidebarIndicator: '#60A5FA',
  ink: '#0F172A',
  text: '#1E293B',
  muted: '#64748B',
  border: '#E2E8F0',
  borderStrong: '#CBD5E1',
  surface: '#ffffff',
  canvas: '#F8FAFC',
  subtle: '#F1F5F9',
  accent: '#1D4ED8',
  accentHover: '#1E40AF',
  accentSoft: '#EFF6FF',
  pastel: {
    peach: '#FFF7ED',
    mint: '#ECFDF5',
    lavender: '#EFF6FF',
    aqua: '#F0F9FF',
    rose: '#FFF1F2'
  },
  radius: 12,
  inputHeight: 42
};

const fontFamily =
  '"Plus Jakarta Sans Variable","Plus Jakarta Sans","Segoe UI",-apple-system,BlinkMacSystemFont,Arial,"Noto Sans Bengali",sans-serif';
const displayFamily = '"Outfit Variable","Outfit",' + fontFamily;

export const adminTheme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: tokens.accent, dark: tokens.accentHover, contrastText: '#fff' },
    secondary: { main: tokens.ink, contrastText: '#fff' },
    success: { main: '#15803D' },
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
    h1: { fontFamily: displayFamily, fontSize: '1.65rem', fontWeight: 700, letterSpacing: '-0.02em', color: tokens.ink },
    h2: { fontFamily: displayFamily, fontSize: '1.25rem', fontWeight: 700, letterSpacing: '-0.01em', color: tokens.ink },
    h3: { fontFamily: displayFamily, fontSize: '1.05rem', fontWeight: 650, color: tokens.ink },
    subtitle2: { fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600 },
    body2: { fontSize: '.875rem' },
    caption: { fontSize: '.78rem' }
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: { body: { backgroundColor: tokens.canvas, letterSpacing: 'normal' } }
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 8, minHeight: 40, paddingInline: 16, letterSpacing: 'normal' },
        sizeSmall: { minHeight: 32, paddingInline: 12 },
        outlined: { borderColor: tokens.borderStrong, color: tokens.text, backgroundColor: '#fff', '&:hover': { borderColor: tokens.muted, background: tokens.subtle } }
      }
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: { rounded: { borderRadius: tokens.radius } }
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          backgroundColor: '#fff',
          '& .MuiOutlinedInput-notchedOutline': { borderColor: tokens.borderStrong },
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#b9bec7' },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: tokens.accent, borderWidth: 1.5 }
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
        head: { color: tokens.muted, fontWeight: 600, fontSize: '.75rem', textTransform: 'uppercase', letterSpacing: '.04em', background: tokens.subtle, borderBottom: `1px solid ${tokens.border}`, whiteSpace: 'nowrap' },
        body: { borderBottom: `1px solid ${tokens.border}`, fontSize: '.875rem' }
      }
    },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 14 } } },
    MuiDialogTitle: { styleOverrides: { root: { fontFamily: displayFamily, fontWeight: 700 } } },
    MuiTypography: { styleOverrides: { root: { letterSpacing: 'normal' } } },
    MuiLink: { styleOverrides: { root: { color: tokens.accent } } },
    MuiTooltip: { styleOverrides: { tooltip: { backgroundColor: tokens.ink, fontSize: '.75rem' } } },
    MuiTab: { styleOverrides: { root: { textTransform: 'none', fontWeight: 600, minHeight: 44 } } }
  }
});
