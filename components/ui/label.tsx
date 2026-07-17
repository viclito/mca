"use client"

import * as React from "react"
import { styled } from "@mui/material/styles"

const StyledLabel = styled("label")(({ theme }) => ({
  fontSize: "0.875rem",
  fontWeight: 500,
  color: theme.palette.text.primary,
  lineHeight: 1,
  cursor: "pointer",
  display: "inline-block",
}))

const Label = React.forwardRef<
  HTMLLabelElement,
  React.ComponentPropsWithoutRef<"label">
>((props, ref) => (
  <StyledLabel
    ref={ref}
    {...props}
  />
))
Label.displayName = "Label"

export { Label }
