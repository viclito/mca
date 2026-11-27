"use client"
import * as React from "react"

import { cn } from "@/lib/utils"

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          "flex min-h-[80px] w-full rounded-[12px] border border-[#e2eae6] bg-white px-3.5 py-2.5 text-sm text-[#1c2421] placeholder:text-[#687771] transition-colors focus-visible:outline-none focus-visible:border-[#1ab293] focus-visible:ring-1 focus-visible:ring-[#1ab293] disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Textarea.displayName = "Textarea"

export { Textarea }
