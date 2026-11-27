import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
  palette: {
    primary: {
      main: "#0769ce", // Academic Cobalt Blue
      light: "#3b8fe6",
      dark: "#035392",
      contrastText: "#ffffff",
    },
    secondary: {
      main: "#0b6efd", // Electric Royal Blue
      light: "#3b8fe6",
      dark: "#0769ce",
      contrastText: "#ffffff",
    },
    success: {
      main: "#10b981", // Emerald Success
      light: "#34d399",
      dark: "#047857",
      contrastText: "#ffffff",
    },
    warning: {
      main: "#f59e0b", // Warning
      light: "#fbbf24",
      dark: "#b45309",
      contrastText: "#ffffff",
    },
    error: {
      main: "#ef4444", // Error
      light: "#f87171",
      dark: "#b91c1c",
      contrastText: "#ffffff",
    },
    background: {
      default: "#f4f7fb", // Cool porcelain blue background canvas
      paper: "#ffffff", // Pure White cards
    },
    text: {
      primary: "#0e1f3b", // Oxford Navy from MCA HUB wordmark
      secondary: "#5b6b82", // Muted cool slate-navy text
      disabled: "#94a3b8",
    },
    divider: "rgba(223, 231, 242, 0.85)", // Soft border
  },
  typography: {
    fontFamily: [
      "var(--font-geist-sans)",
      "Inter",
      "-apple-system",
      "BlinkMacSystemFont",
      '"Segoe UI"',
      "Roboto",
      "sans-serif",
    ].join(","),
    h1: {
      fontWeight: 800,
      fontSize: "2.25rem",
      lineHeight: 1.25,
      letterSpacing: "-0.02em",
      color: "#0e1f3b",
    },
    h2: {
      fontWeight: 700,
      fontSize: "1.875rem",
      lineHeight: 1.3,
      letterSpacing: "-0.02em",
      color: "#0e1f3b",
    },
    h3: {
      fontWeight: 700,
      fontSize: "1.5rem",
      lineHeight: 1.35,
      letterSpacing: "-0.01em",
      color: "#0e1f3b",
    },
    h4: {
      fontWeight: 600,
      fontSize: "1.25rem",
      lineHeight: 1.4,
      color: "#0e1f3b",
    },
    h5: {
      fontWeight: 600,
      fontSize: "1.125rem",
      lineHeight: 1.4,
      color: "#0e1f3b",
    },
    h6: {
      fontWeight: 600,
      fontSize: "1rem",
      lineHeight: 1.45,
      color: "#0e1f3b",
    },
    body1: {
      fontSize: "0.9375rem",
      lineHeight: 1.5,
      color: "#0e1f3b",
    },
    body2: {
      fontSize: "0.875rem",
      lineHeight: 1.5,
      color: "#5b6b82",
    },
    button: {
      textTransform: "none",
      fontWeight: 600,
      fontSize: "0.875rem",
    },
  },
  shape: {
    borderRadius: 16, // Matching --radius: 1rem (16px)
  },
  shadows: [
    "none",
    "0px 1px 2px rgba(7, 105, 206, 0.02)",
    "0px 2px 4px rgba(7, 105, 206, 0.02)",
    "0px 4px 6px rgba(7, 105, 206, 0.02)",
    "0px 8px 16px -4px rgba(7, 105, 206, 0.04), 0px 4px 8px -2px rgba(7, 105, 206, 0.02)",
    "0px 10px 20px -5px rgba(7, 105, 206, 0.04), 0px 4px 10px -3px rgba(7, 105, 206, 0.02)",
    "0px 8px 30px rgba(7, 105, 206, 0.04), 0px 4px 10px rgba(0, 0, 0, 0.02)", // Card soft shadow
    ...Array(18).fill("none"), // Fill remaining shadows to satisfy the 25 elevation levels
  ] as unknown as import("@mui/material/styles").Shadows,
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          padding: "8px 18px",
          fontWeight: 700,
          boxShadow: "none",
          transition: "all 0.2s ease-in-out",
          "&:hover": {
            boxShadow: "none",
            transform: "translateY(-1px)",
          },
          "&:active": {
            transform: "translateY(0)",
          },
          "&.MuiButton-containedPrimary": {
            background: "#0769ce",
            color: "#ffffff",
            "&:hover": {
              background: "#035392",
              transform: "translateY(-1px)",
            },
          },
          "&.MuiButton-outlinedPrimary": {
            borderColor: "#0769ce",
            color: "#0769ce",
            "&:hover": {
              background: "rgba(7, 105, 206, 0.05)",
              borderColor: "#035392",
            },
          },
          "&.MuiButton-containedSecondary": {
            background: "#0b6efd",
            color: "#ffffff",
            "&:hover": {
              background: "#0769ce",
            },
          },
          "&.MuiButton-outlinedSecondary": {
            borderColor: "#0b6efd",
            color: "#0b6efd",
            "&:hover": {
              background: "rgba(11, 110, 253, 0.05)",
              borderColor: "#0769ce",
            },
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: "0px 8px 30px rgba(7, 105, 206, 0.04), 0px 4px 10px rgba(0, 0, 0, 0.02)",
          border: "1px solid rgba(223, 231, 242, 0.7)",
          backgroundImage: "none",
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
        },
        rounded: {
          borderRadius: 16,
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          transition: "all 0.2s ease-in-out",
          backgroundColor: "#ffffff",
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: "#0769ce",
            borderWidth: 1.5,
          },
        },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          backgroundColor: "#f4f7fb",
          "& .MuiTableCell-head": {
            color: "#5b6b82",
            fontWeight: 700,
            fontSize: "0.75rem",
            textTransform: "uppercase",
            letterSpacing: "0.05em",
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          padding: "16px 24px",
          borderColor: "rgba(223, 231, 242, 0.7)",
          color: "#0e1f3b",
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 16,
          boxShadow: "0 20px 25px -5px rgba(7, 105, 206, 0.06), 0 10px 10px -5px rgba(0, 0, 0, 0.02)",
        },
      },
    },
  },
});
