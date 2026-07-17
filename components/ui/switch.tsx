"use client"

import * as React from "react"
import { Switch as MuiSwitch } from "@mui/material"

export interface SwitchProps {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  id?: string;
  name?: string;
  disabled?: boolean;
  className?: string;
}

const Switch = ({ checked, onCheckedChange, id, name, disabled }: SwitchProps) => (
  <MuiSwitch
    checked={!!checked}
    onChange={(_, val) => onCheckedChange?.(val)}
    id={id}
    name={name}
    disabled={disabled}
    size="small"
    sx={{
      "& .MuiSwitch-switchBase.Mui-checked": { color: "primary.main" },
      "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { bgcolor: "primary.main" },
    }}
  />
)
Switch.displayName = "Switch"

export { Switch }
