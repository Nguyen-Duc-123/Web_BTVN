import { createTheme } from '@mui/material/styles';

export const googleTheme = createTheme({
  palette: {
    primary: {
      main: '#1a73e8', // Google Blue
      dark: '#1557b0',
      light: '#e8f0fe',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#5f6368', // Google Grey
    },
    background: {
      default: '#f8f9fa',
      paper: '#ffffff',
    },
    text: {
      primary: '#202124',
      secondary: '#5f6368',
    },
    success: {
      main: '#1e8e3e',
      light: '#e6f4ea',
    },
    warning: {
      main: '#b06000',
      light: '#feefc3',
    },
    error: {
      main: '#d93025',
      light: '#fce8e6',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Segoe UI", "Helvetica", "Arial", sans-serif',
    button: { textTransform: 'none', fontWeight: 500 },
  },
  shape: { borderRadius: 8 },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 24,
          padding: '8px 22px',
          fontSize: '0.875rem',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: '0 1px 2px 0 rgba(60,64,67,0.3), 0 1px 3px 1px rgba(60,64,67,0.15)',
          borderRadius: 12,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        rounded: {
          borderRadius: 12,
        },
      },
    },
  },
});
