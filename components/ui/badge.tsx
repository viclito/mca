"use client"
import * as React from "react"
import { Chip } from "@mui/material"

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "destructive" | "outline";
}

function Badge({ className, variant = "default", children, ...props }: BadgeProps) {
  let customStyle = {};

  if (variant === "default") {
    customStyle = {
      backgroundColor: "#e6f7f3",
      color: "#0f766e",
      border: "none",
    };
  } else if (variant === "secondary") {
    customStyle = {
      backgroundColor: "#fef3c7",
      color: "#b45309",
      border: "none",
    };
  } else if (variant === "destructive") {
    customStyle = {
      backgroundColor: "#ffe4e6",
      color: "#be123c",
      border: "none",
    };
  } else if (variant === "outline") {
    customStyle = {
      backgroundColor: "transparent",
      color: "#687771",
      border: "1px solid #e2eae6",
    };
  }

  return (
    <Chip
      label={children}
      className={className}
      sx={{
        height: 24,
        fontSize: "0.75rem",
        fontWeight: 700,
        borderRadius: "8px",
        transition: "all 0.2s",
        "& .MuiChip-label": {
          display: "inline-flex",
          alignItems: "center",
          gap: "4px",
          px: 1.5,
        },
        ...customStyle,
      }}
      {...(props as Record<string, unknown>)}
    />
  )
}

export { Badge }
