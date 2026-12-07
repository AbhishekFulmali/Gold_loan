import { createTheme } from '@mui/material/styles';

/**
 * Gold Loan Management Portal — MUI Theme
 * Supports Light Mode (Enterprise CBI brand) and Neon Dark Mode.
 */

export const LIGHT_COLORS = {
  // Modern Coral-Orange & Slate Brand (from reference UI)
  primary: '#FF5A3C',       // Vibrant Coral-Orange — active nav & primary actions
  primaryLight: '#FF7E66',
  primaryDark: '#E04326',

  secondary: '#1E293B',     // Crisp Dark Slate — dark pills & headers
  secondaryLight: '#334155',

  accent: '#2F5B4C',        // Deep Teal-Green — secondary action buttons
  accentLight: '#4A7C6B',

  // Neutrals
  background: '#F7F8FA',
  surface: '#FFFFFF',
  surfaceElevated: '#F9FAFB',
  border: '#E5E7EB',
  borderLight: '#F1F5F9',

  // Text
  textPrimary: '#111827',
  textSecondary: '#374151',
  textMuted: '#6B7280',

  // Status
  success: '#16A34A',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#2563EB',

  // Workflow stages
  draft: '#64748B',
  pending: '#F59E0B',
  approved: '#16A34A',
  pushback: '#EF4444',
  completed: '#2563EB',
};

export const NEON_DARK_COLORS = {
  // Neon Green Brand
  primary: '#D4FF00',       // Neon Yellow-Green
  primaryLight: '#E6FF66',
  primaryDark: '#99B300',

  secondary: '#FF3366',     // Neon Pink
  secondaryLight: '#FF668C',

  accent: '#00FFFF',        // Cyan
  accentLight: '#66FFFF',

  // Neutrals
  background: '#161618',    // Deep Dark Grey
  surface: '#222327',       // Elevated Dark Grey
  surfaceElevated: '#2A2B30',
  border: '#475569',
  borderLight: '#64748B',

  // Text — High Contrast Bright Colors
  textPrimary: '#FFFFFF',
  textSecondary: '#E2E8F0',
  textMuted: '#CBD5E1',

  // Status
  success: '#D4FF00',       // Using primary neon green for success
  warning: '#FFB800',
  error: '#FF3366',
  info: '#00FFFF',

  // Workflow stages
  draft: '#94A3B8',
  pending: '#FFB800',
  approved: '#D4FF00',
  pushback: '#FF3366',
  completed: '#00FFFF',
};

// Safe Hex to RGBA conversion utility for handling opacity
export const hexToRgba = (hex, opacity) => {
  if (!hex) return 'transparent';
  const cleanHex = hex.replace('#', '');
  const r = parseInt(cleanHex.substring(0, 2), 16) || 0;
  const g = parseInt(cleanHex.substring(2, 4), 16) || 0;
  const b = parseInt(cleanHex.substring(4, 6), 16) || 0;
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
};

export const getTheme = (mode) => {
  const isDark = mode === 'dark';
  const COLORS = isDark ? NEON_DARK_COLORS : LIGHT_COLORS;

  return createTheme({
    palette: {
      mode: isDark ? 'dark' : 'light',
      customColors: COLORS,
      primary: {
        main: COLORS.primary,
        light: COLORS.primaryLight,
        dark: COLORS.primaryDark,
        contrastText: isDark ? '#000000' : '#FFFFFF',
      },
      secondary: {
        main: COLORS.secondary,
        light: COLORS.secondaryLight,
        contrastText: isDark ? '#000000' : '#FFFFFF',
      },
      background: {
        default: COLORS.background,
        paper: COLORS.surface,
      },
      text: {
        primary: COLORS.textPrimary,
        secondary: COLORS.textSecondary,
        disabled: COLORS.textMuted,
      },
      divider: COLORS.border,
      success: { main: COLORS.success },
      warning: { main: COLORS.warning },
      error: { main: COLORS.error },
      info: { main: COLORS.info },
    },

    typography: {
      fontFamily: '"Inter", "Roboto", "Helvetica Neue", Arial, sans-serif',
      h4: { fontWeight: 700, letterSpacing: '-0.02em', color: COLORS.textPrimary },
      h5: { fontWeight: 700, letterSpacing: '-0.01em', color: COLORS.textPrimary },
      h6: { fontWeight: 700, color: COLORS.textPrimary },
      subtitle1: { fontWeight: 600, color: COLORS.textPrimary },
      subtitle2: { fontWeight: 600, fontSize: '0.85rem', color: COLORS.textSecondary },
      body1: { color: COLORS.textPrimary, fontWeight: 500 },
      body2: { color: COLORS.textSecondary, fontWeight: 500 },
      caption: { color: COLORS.textSecondary, fontWeight: 500 },
      button: { fontWeight: 600, textTransform: 'none' },
    },

    shape: {
      borderRadius: 10,
    },

    shadows: [
      'none',
      isDark ? '0 1px 3px rgba(0,0,0,0.5)' : '0 1px 3px rgba(0,0,0,0.04)',
      isDark ? '0 2px 6px rgba(0,0,0,0.5)' : '0 2px 6px rgba(0,0,0,0.06)',
      isDark ? '0 4px 12px rgba(0,0,0,0.5)' : '0 4px 12px rgba(0,0,0,0.08)',
      isDark ? '0 6px 16px rgba(0,0,0,0.6)' : '0 6px 16px rgba(0,0,0,0.10)',
      isDark ? '0 8px 24px rgba(0,0,0,0.6)' : '0 8px 24px rgba(0,0,0,0.12)',
      ...Array(19).fill(isDark ? '0 8px 24px rgba(0,0,0,0.6)' : '0 8px 24px rgba(0,0,0,0.12)'),
    ],

    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundColor: COLORS.background,
            color: COLORS.textPrimary,
            scrollbarWidth: 'thin',
            '&::-webkit-scrollbar': { width: '6px' },
            '&::-webkit-scrollbar-thumb': {
              backgroundColor: COLORS.textMuted,
              borderRadius: '3px',
            },
          },
        },
      },

      MuiAppBar: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          root: {
            backgroundColor: isDark ? COLORS.surfaceElevated : COLORS.primary,
            borderBottom: isDark ? `2px solid #42F587` : `1px solid ${COLORS.border}`,
            boxShadow: isDark ? `0px 4px 20px rgba(66, 245, 135, 0.6), 0px 0px 10px rgba(66, 245, 135, 0.4)` : 'none',
            color: isDark ? COLORS.textPrimary : '#FFFFFF',
          },
        },
      },

      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: {
            borderRadius: 8,
            padding: '8px 20px',
            fontSize: '0.875rem',
            transition: 'all 0.2s ease',
          },
          containedPrimary: {
            backgroundColor: COLORS.primary,
            color: isDark ? '#000000' : '#FFFFFF',
            fontWeight: 700,
            '&:hover': {
              backgroundColor: COLORS.primaryLight,
              transform: 'translateY(-1px)',
              boxShadow: isDark ? `0 4px 12px ${hexToRgba(COLORS.primary, 0.4)}` : '0 4px 12px rgba(27,42,74,0.3)',
            },
          },
          outlinedPrimary: {
            borderColor: COLORS.primary,
            color: COLORS.primary,
            '&:hover': {
              backgroundColor: hexToRgba(COLORS.primary, 0.1),
              borderColor: COLORS.primaryLight,
            },
          },
        },
      },

      MuiPaper: {
        defaultProps: { elevation: 1 },
        styleOverrides: {
          root: {
            borderRadius: 12,
            backgroundColor: COLORS.surface,
            border: `1px solid ${COLORS.borderLight}`,
            backgroundImage: 'none', // Disable MUI dark mode white overlay
          },
        },
      },

      MuiCard: {
        defaultProps: { elevation: 1 },
        styleOverrides: {
          root: {
            borderRadius: 14,
            backgroundColor: COLORS.surface,
            border: `1px solid ${COLORS.borderLight}`,
            transition: 'transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease',
            backgroundImage: 'none',
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow: isDark ? `0 8px 25px ${hexToRgba(COLORS.primary, 0.1)}` : '0 8px 25px rgba(0,0,0,0.08)',
              borderColor: isDark ? hexToRgba(COLORS.primary, 0.5) : COLORS.borderLight,
            },
          },
        },
      },

      MuiTextField: {
        defaultProps: { variant: 'outlined', size: 'small' },
        styleOverrides: {
          root: {
            '& input:-webkit-autofill': {
              WebkitBoxShadow: isDark ? `0 0 0 1000px ${COLORS.surfaceElevated} inset !important` : `0 0 0 1000px #fff inset !important`,
              WebkitTextFillColor: isDark ? `${COLORS.textPrimary} !important` : 'inherit',
              transition: 'background-color 5000s ease-in-out 0s',
            },
            '& .MuiOutlinedInput-root': {
              borderRadius: 8,
              backgroundColor: isDark ? COLORS.surfaceElevated : 'transparent',
              '& fieldset': {
                borderColor: COLORS.border,
              },
              '&:hover fieldset': {
                borderColor: COLORS.primaryLight,
              },
              '&.Mui-focused fieldset': {
                borderColor: COLORS.primary,
              },
            },
            '& .MuiInputBase-input': {
              color: COLORS.textPrimary,
              fontWeight: 500,
            },
            '& .MuiInputBase-input.Mui-disabled': {
              WebkitTextFillColor: isDark ? '#F1F5F9' : '#0F172A',
              color: isDark ? '#F1F5F9' : '#0F172A',
              fontWeight: 600,
              opacity: 1,
            },
            '& .MuiInputLabel-root': {
              color: COLORS.textSecondary,
              fontWeight: 600,
            },
            '& .MuiInputLabel-root.Mui-disabled': {
              color: isDark ? '#CBD5E1' : '#334155',
              fontWeight: 600,
            },
          },
        },
      },

      MuiInputLabel: {
        styleOverrides: {
          root: {
            color: COLORS.textSecondary,
            fontWeight: 600,
            '&.Mui-disabled': {
              color: isDark ? '#CBD5E1' : '#334155',
            },
          },
        },
      },

      MuiFormLabel: {
        styleOverrides: {
          root: {
            color: COLORS.textSecondary,
            fontWeight: 600,
            '&.Mui-disabled': {
              color: isDark ? '#CBD5E1' : '#334155',
            },
          },
        },
      },

      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 6,
            fontWeight: 600,
            fontSize: '0.75rem',
          },
        },
      },

      MuiTableHead: {
        styleOverrides: {
          root: {
            '& .MuiTableCell-head': {
              fontWeight: 700,
              backgroundColor: COLORS.surfaceElevated,
              color: COLORS.textPrimary,
              fontSize: '0.8rem',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              borderBottom: `2px solid ${COLORS.border}`,
            },
          },
        },
      },

      MuiDrawer: {
        styleOverrides: {
          paper: {
            border: 'none',
            borderRight: `1px solid ${COLORS.border}`,
            backgroundColor: COLORS.surface,
            boxShadow: 'none',
          },
        },
      },

      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: 16,
            backgroundColor: COLORS.surface,
            backgroundImage: 'none',
          },
        },
      },
    },
  });
};

// Ensure backward compatibility during the refactoring process
export const COLORS = LIGHT_COLORS;
export default getTheme('light');
