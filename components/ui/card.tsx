"use client"
import * as React from "react"
import { Card as MuiCard, CardContent as MuiCardContent, Typography, Box } from "@mui/material"

const Card = React.forwardRef<HTMLDivElement, any>(
  ({ className, ...props }, ref) => (
    <MuiCard
      ref={ref as any}
      className={className}
      {...props}
    />
  )
)
Card.displayName = "Card"

const CardHeader = React.forwardRef<HTMLDivElement, any>(
  ({ className, sx, ...props }, ref) => (
    <Box
      ref={ref as any}
      className={className}
      sx={{
        p: 3,
        display: "flex",
        flexDirection: "column",
        gap: 0.5,
        ...sx,
      }}
      {...props}
    />
  )
)
CardHeader.displayName = "CardHeader"

const CardTitle = React.forwardRef<HTMLParagraphElement, any>(
  ({ className, ...props }, ref) => (
    <Typography
      ref={ref as any}
      variant="h6"
      className={className}
      sx={{ fontWeight: 700, fontSize: "1.125rem", color: "text.primary" }}
      {...props}
    />
  )
)
CardTitle.displayName = "CardTitle"

const CardDescription = React.forwardRef<HTMLParagraphElement, any>(
  ({ className, ...props }, ref) => (
    <Typography
      ref={ref as any}
      variant="body2"
      color="text.secondary"
      className={className}
      {...props}
    />
  )
)
CardDescription.displayName = "CardDescription"

const CardContent = React.forwardRef<HTMLDivElement, any>(
  ({ className, ...props }, ref) => (
    <MuiCardContent
      ref={ref as any}
      className={className}
      {...props}
    />
  )
)
CardContent.displayName = "CardContent"

const CardFooter = React.forwardRef<HTMLDivElement, any>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={className}
      style={{ display: "flex", alignItems: "center", padding: "16px 24px", paddingTop: 0 }}
      {...props}
    />
  )
)
CardFooter.displayName = "CardFooter"

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent }
