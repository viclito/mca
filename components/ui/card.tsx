"use client"
import * as React from "react"
import { Card as MuiCard, CardContent as MuiCardContent, Typography, Box } from "@mui/material"
import { cn } from "@/lib/utils"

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
      className={cn("flex flex-col gap-1.5 p-6", className)}
      sx={sx}
      {...props}
    />
  )
)
CardHeader.displayName = "CardHeader"

const CardTitle = React.forwardRef<HTMLParagraphElement, any>(
  ({ className, ...props }, ref) => (
    <Typography
      ref={ref as any}
      component="h3"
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
      className={cn("flex items-center px-6 pb-4 pt-0", className)}
      {...props}
    />
  )
)
CardFooter.displayName = "CardFooter"

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent }
