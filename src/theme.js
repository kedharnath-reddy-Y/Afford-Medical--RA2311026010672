import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#6366f1',
      light: '#818cf8',
      dark: '#4f46e5',
    },
    secondary: {
      main: '#f43f5e',
    },
    background: {
      default: '#06080f',
      paper: '#111827',
    },
    text: {
      primary: '#f1f5f9',
      secondary: '#94a3b8',
      disabled: '#475569',
    },
    success: {
      main: '#10b981',
    },
    warning: {
      main: '#f59e0b',
    },
    error: {
      main: '#f43f5e',
    },
    info: {
      main: '#06b6d4',
    },
    divider: 'rgba(148, 163, 184, 0.08)',
    placement: {
      main: '#f43f5e',
      bg: 'rgba(244, 63, 94, 0.08)',
      glow: 'rgba(244, 63, 94, 0.15)',
    },
    result: {
      main: '#f59e0b',
      bg: 'rgba(245, 158, 11, 0.08)',
      glow: 'rgba(245, 158, 11, 0.15)',
    },
    event: {
      main: '#06b6d4',
      bg: 'rgba(6, 182, 212, 0.08)',
      glow: 'rgba(6, 182, 212, 0.15)',
    },
  },
  typography: {
    fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, sans-serif',
    h1: { fontWeight: 700, letterSpacing: '-0.03em' },
    h2: { fontWeight: 700, letterSpacing: '-0.02em' },
    h6: { fontWeight: 700, letterSpacing: '-0.02em' },
    subtitle2: { fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', fontSize: '0.7rem' },
    caption: { fontFamily: '"JetBrains Mono", monospace', fontSize: '0.72rem' },
    body2: { color: '#94a3b8' },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundImage: `
            radial-gradient(ellipse 600px 400px at 15% 10%, rgba(99, 102, 241, 0.05) 0%, transparent 70%),
            radial-gradient(ellipse 500px 300px at 85% 85%, rgba(244, 63, 94, 0.03) 0%, transparent 70%)
          `,
          backgroundAttachment: 'fixed',
          '&::-webkit-scrollbar': { width: 5 },
          '&::-webkit-scrollbar-track': { background: 'transparent' },
          '&::-webkit-scrollbar-thumb': { background: 'rgba(148,163,184,0.12)', borderRadius: 10 },
          '&::-webkit-scrollbar-thumb:hover': { background: 'rgba(148,163,184,0.2)' },
          '::selection': { background: 'rgba(99, 102, 241, 0.3)' },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          border: '1px solid rgba(148, 163, 184, 0.06)',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: 8,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 700,
          letterSpacing: '0.04em',
        },
      },
    },
  },
});

export default theme;
