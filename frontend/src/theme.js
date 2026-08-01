import { createTheme, alpha } from "@mui/material/styles";

const ink = "#0b0f19";
const subInk = "#475467";
const accent = "#ff6a3d";
const accentDark = "#e85a2b";
const surface = "#ffffff";
const canvas = "#fafaf7";
const line = "#ececee";

export const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: ink, contrastText: "#ffffff" },
    secondary: { main: accent, dark: accentDark, contrastText: "#ffffff" },
    background: { default: canvas, paper: surface },
    text: { primary: ink, secondary: subInk },
    divider: line,
    success: { main: "#16a34a" },
    warning: { main: "#d97706" },
    error: { main: "#dc2626" },
    info: { main: "#0ea5e9" }
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: "'Inter', system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
    h1: { fontWeight: 700, letterSpacing: "-0.02em" },
    h2: { fontWeight: 700, letterSpacing: "-0.02em" },
    h3: { fontWeight: 700, letterSpacing: "-0.02em" },
    h4: { fontWeight: 700, letterSpacing: "-0.01em" },
    h5: { fontWeight: 700, letterSpacing: "-0.01em" },
    h6: { fontWeight: 600 },
    subtitle1: { fontWeight: 600 },
    subtitle2: { fontWeight: 600 },
    button: { textTransform: "none", fontWeight: 600, letterSpacing: 0 }
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: canvas,
          WebkitFontSmoothing: "antialiased",
          MozOsxFontSmoothing: "grayscale"
        },
        "::selection": { background: alpha(accent, 0.2) }
      }
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: alpha("#ffffff", 0.85),
          color: ink,
          backdropFilter: "saturate(180%) blur(12px)",
          WebkitBackdropFilter: "saturate(180%) blur(12px)",
          boxShadow: "none",
          borderBottom: `1px solid ${line}`
        }
      }
    },
    MuiButton: {
      defaultProps: { disableElevation: true, disableRipple: false },
      styleOverrides: {
        root: {
          borderRadius: 10,
          paddingInline: 18,
          paddingBlock: 8,
          transition: "transform .15s ease, background-color .2s ease, box-shadow .2s ease"
        },
        sizeLarge: { paddingBlock: 11, fontSize: 15 },
        containedPrimary: {
          backgroundColor: ink,
          "&:hover": { backgroundColor: "#1f2937" }
        },
        containedSecondary: {
          backgroundColor: accent,
          "&:hover": { backgroundColor: accentDark }
        },
        outlined: {
          borderColor: line,
          "&:hover": { borderColor: ink, backgroundColor: alpha(ink, 0.03) }
        }
      }
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          transition: "background-color .15s ease",
          "&:hover": { backgroundColor: alpha(ink, 0.06) }
        }
      }
    },
    MuiCard: {
      styleOverrides: {
        root: {
          border: `1px solid ${line}`,
          boxShadow: "none",
          transition:
            "transform .25s cubic-bezier(.2,.7,.2,1), box-shadow .25s ease, border-color .2s ease"
        }
      }
    },
    MuiPaper: {
      styleOverrides: {
        outlined: { borderColor: line },
        rounded: { borderRadius: 12 }
      }
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 500, borderRadius: 8 },
        outlined: { borderColor: line }
      }
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          backgroundColor: surface,
          "& .MuiOutlinedInput-notchedOutline": { borderColor: line },
          "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: alpha(ink, 0.4) },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: ink,
            borderWidth: 1
          }
        }
      }
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          fontWeight: 600,
          color: subInk,
          fontSize: 12,
          textTransform: "uppercase",
          letterSpacing: 0.5,
          backgroundColor: alpha(canvas, 0.6)
        }
      }
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: { backgroundColor: ink, fontSize: 12, padding: "6px 10px", borderRadius: 6 },
        arrow: { color: ink }
      }
    },
    MuiDivider: { styleOverrides: { root: { borderColor: line } } },
    MuiLink: { defaultProps: { underline: "hover" } }
  }
});
