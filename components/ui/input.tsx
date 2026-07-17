"use client"
import * as React from "react"
import { OutlinedInput } from "@mui/material"

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <OutlinedInput
        type={type}
        fullWidth
        size="small"
        inputRef={ref}
        className={className}
        {...(props as any)}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }
