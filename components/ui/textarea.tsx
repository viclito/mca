"use client"
import * as React from "react"

import { cn } from "@/lib/utils"

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          "flex min-h-[80px] w-full rounded-[12px] border border-[#dfe7f2] bg-white px-3.5 py-2.5 text-sm text-[#0e1f3b] placeholder:text-[#5b6b82] transition-colors focus-visible:outline-none focus-visible:border-[#0769ce] focus-visible:ring-1 focus-visible:ring-[#0769ce] disabled:cursor-not-allowed disabled:opacity-50",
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
