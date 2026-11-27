"use client"
import * as React from "react"
import { Button as MuiButton } from "@mui/material"
import { cn } from "@/lib/utils"

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  size?: "default" | "sm" | "lg" | "icon";
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", asChild, children, ...props }, ref) => {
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

    const hasCustomRadius = !!className && /\brounded-/.test(className);
    const sizeStyles = 
      size === "sm" ? { py: 0.5, px: 1.5, fontSize: "0.75rem", minWidth: "auto" } :
      size === "lg" ? { py: 1.5, px: 3, fontSize: "1rem" } :
      size === "icon" ? { p: 1, minWidth: "auto", ...(hasCustomRadius ? {} : { borderRadius: "50%" }) } : {};

    if (asChild && React.isValidElement(children)) {
      const child = children as React.ReactElement<any>;
      const { className: childClassName, children: childChildren, ...childProps } = child.props || {};
      return (
        <MuiButton
          ref={ref as any}
          component={child.type as React.ElementType}
          variant={muiVariant}
          color={color}
          className={cn(className, childClassName)}
          sx={{
            textTransform: "none",
            ...(variant === "link" && { textDecoration: "underline" }),
            ...sizeStyles,
          }}
          {...(props as any)}
          {...childProps}
        >
          {childChildren}
        </MuiButton>
      );
    }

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
      >
        {children}
      </MuiButton>
    )
  }
)
Button.displayName = "Button"

export { Button }
