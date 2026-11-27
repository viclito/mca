"use client"
import * as React from "react"
import { Chip } from "@mui/material"

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "destructive" | "outline";
}

function Badge({ className, variant = "default", children, ...props }: BadgeProps) {
  let customStyle: Record<string, string> = {};
  const hasCustomBg = !!className && /\bbg-/.test(className);
  const hasCustomText = !!className && /\btext-(?!xs\b|sm\b|base\b|lg\b|\[)/.test(className);
  const hasCustomBorder = !!className && /\bborder(?:-|$)/.test(className);
  const hasCustomHeight = !!className && /\bh-/.test(className);

  if (variant === "default") {
    customStyle = {
      ...(hasCustomBg ? {} : { backgroundColor: "#e6f7f3" }),
      ...(hasCustomText ? {} : { color: "#0f766e" }),
      ...(hasCustomBorder ? {} : { border: "none" }),
    };
  } else if (variant === "secondary") {
    customStyle = {
      ...(hasCustomBg ? {} : { backgroundColor: "#fef3c7" }),
      ...(hasCustomText ? {} : { color: "#b45309" }),
      ...(hasCustomBorder ? {} : { border: "none" }),
    };
  } else if (variant === "destructive") {
    customStyle = {
      ...(hasCustomBg ? {} : { backgroundColor: "#ffe4e6" }),
      ...(hasCustomText ? {} : { color: "#be123c" }),
      ...(hasCustomBorder ? {} : { border: "none" }),
    };
  } else if (variant === "outline") {
    customStyle = {
      ...(hasCustomBg ? {} : { backgroundColor: "transparent" }),
      ...(hasCustomText ? {} : { color: "#687771" }),
      ...(hasCustomBorder ? {} : { border: "1px solid #e2eae6" }),
    };
  }

  return (
    <Chip
      label={children}
      className={className}
      sx={{
        ...(hasCustomHeight ? {} : { height: 24 }),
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
