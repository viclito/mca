import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
  palette: {
    primary: {
      main: "#1ab293", // TeamHub Mint Green
      light: "#4fd1b5",
      dark: "#15987d",
      contrastText: "#ffffff",
    },
    secondary: {
      main: "#0ea5e9", // Sky Blue
      light: "#38bdf8",
      dark: "#0284c7",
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
      default: "#f3f8f6", // Pale minty background canvas
      paper: "#ffffff", // Pure White cards
    },
    text: {
      primary: "#1c2421", // Deep charcoal-green text
      secondary: "#687771", // Muted green-gray text
      disabled: "#a0afaa",
    },
    divider: "rgba(226, 234, 230, 0.8)", // Soft border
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
      color: "#1c2421",
    },
    h2: {
      fontWeight: 700,
      fontSize: "1.875rem",
      lineHeight: 1.3,
      letterSpacing: "-0.02em",
      color: "#1c2421",
    },
    h3: {
      fontWeight: 700,
      fontSize: "1.5rem",
      lineHeight: 1.35,
      letterSpacing: "-0.01em",
      color: "#1c2421",
    },
    h4: {
      fontWeight: 600,
      fontSize: "1.25rem",
      lineHeight: 1.4,
      color: "#1c2421",
    },
    h5: {
      fontWeight: 600,
      fontSize: "1.125rem",
      lineHeight: 1.4,
      color: "#1c2421",
    },
    h6: {
      fontWeight: 600,
      fontSize: "1rem",
      lineHeight: 1.45,
      color: "#1c2421",
    },
    body1: {
      fontSize: "0.9375rem",
      lineHeight: 1.5,
      color: "#1c2421",
    },
    body2: {
      fontSize: "0.875rem",
      lineHeight: 1.5,
      color: "#687771",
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
    "0px 1px 2px rgba(26, 178, 147, 0.02)",
    "0px 2px 4px rgba(26, 178, 147, 0.02)",
    "0px 4px 6px rgba(26, 178, 147, 0.02)",
    "0px 8px 16px -4px rgba(26, 178, 147, 0.03), 0px 4px 8px -2px rgba(26, 178, 147, 0.02)",
    "0px 10px 20px -5px rgba(26, 178, 147, 0.03), 0px 4px 10px -3px rgba(26, 178, 147, 0.02)",
    "0px 8px 30px rgba(26, 178, 147, 0.04), 0px 4px 10px rgba(0, 0, 0, 0.02)", // Card soft shadow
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
            background: "#1ab293",
            color: "#ffffff",
            "&:hover": {
              background: "#15987d",
              transform: "translateY(-1px)",
            },
          },
          "&.MuiButton-outlinedPrimary": {
            borderColor: "#1ab293",
            color: "#1ab293",
            "&:hover": {
              background: "rgba(26, 178, 147, 0.04)",
              borderColor: "#15987d",
            },
          },
          "&.MuiButton-containedSecondary": {
            background: "#0ea5e9",
            color: "#ffffff",
            "&:hover": {
              background: "#0284c7",
            },
          },
          "&.MuiButton-outlinedSecondary": {
            borderColor: "#0ea5e9",
            color: "#0ea5e9",
            "&:hover": {
              background: "rgba(14, 165, 233, 0.04)",
              borderColor: "#0284c7",
            },
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: "0px 8px 30px rgba(26, 178, 147, 0.04), 0px 4px 10px rgba(0, 0, 0, 0.02)",
          border: "1px solid rgba(226, 234, 230, 0.6)",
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
            borderColor: "#1ab293",
            borderWidth: 1.5,
          },
        },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          backgroundColor: "#f3f8f6",
          "& .MuiTableCell-head": {
            color: "#687771",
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
          borderColor: "rgba(226, 234, 230, 0.6)",
          color: "#1c2421",
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 16,
          boxShadow: "0 20px 25px -5px rgba(26, 178, 147, 0.05), 0 10px 10px -5px rgba(0, 0, 0, 0.02)",
        },
      },
    },
  },
});
