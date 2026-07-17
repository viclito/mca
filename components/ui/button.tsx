"use client"
import * as React from "react"
import { Button as MuiButton } from "@mui/material"

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  size?: "default" | "sm" | "lg" | "icon";
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", asChild, ...props }, ref) => {
    let muiVariant: "contained" | "outlined" | "text" = "contained";
    let color: "primary" | "secondary" | "error" | "inherit" = "primary";
    
    if (variant === "outline") {
      muiVariant = "outlined";
    } else if (variant === "ghost" || variant === "link") {
      muiVariant = "text";
    } else if (variant === "destructive") {
      color = "error";
    } else if (variant === "secondary") {
      color = "secondary";
    }

    const sizeStyles = 
      size === "sm" ? { py: 0.5, px: 1.5, fontSize: "0.75rem", minWidth: "auto" } :
      size === "lg" ? { py: 1.5, px: 3, fontSize: "1rem" } :
      size === "icon" ? { p: 1, minWidth: "auto", borderRadius: "50%" } : {};

    return (
      <MuiButton
        ref={ref as any}
        variant={muiVariant}
        color={color}
        className={className}
        sx={{
          textTransform: "none",
          ...(variant === "link" && { textDecoration: "underline" }),
          ...sizeStyles,
        }}
        {...(props as any)}
      />
    )
  }
)
Button.displayName = "Button"

export { Button }
