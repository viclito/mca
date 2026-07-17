"use client"
import * as React from "react"
import { Chip } from "@mui/material"

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "destructive" | "outline";
}

function Badge({ className, variant = "default", children, ...props }: BadgeProps) {
  let color: "primary" | "secondary" | "error" | "default" = "primary";
  let muiVariant: "filled" | "outlined" = "filled";

  if (variant === "secondary") {
    color = "secondary";
  } else if (variant === "destructive") {
    color = "error";
  } else if (variant === "outline") {
    muiVariant = "outlined";
    color = "default";
  }

  return (
    <Chip
      label={children}
      variant={muiVariant}
      color={color}
      className={className}
      sx={{
        height: 22,
        fontSize: "0.75rem",
        fontWeight: 600,
        borderRadius: "9999px",
        "& .MuiChip-label": {
          display: "inline-flex",
          alignItems: "center",
          gap: "4px",
          px: 1.25,
        }
      }}
      {...(props as any)}
    />
  )
}

export { Badge }
