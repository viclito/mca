"use client"

import * as React from "react"
import {
  Select as MuiSelect,
  MenuItem,
  FormControl,
  ListSubheader,
  Divider,
  SelectChangeEvent,
} from "@mui/material"

interface SelectProps {
  children?: React.ReactNode;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  name?: string;
  disabled?: boolean;
  required?: boolean;
}

// Scan children tree and extract the label for a given value
function findLabelForValue(nodes: React.ReactNode, targetValue: string): React.ReactNode {
  let label: React.ReactNode = targetValue;
  React.Children.forEach(nodes, (child) => {
    if (!React.isValidElement(child)) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const el = child as React.ReactElement<any>;
    if (el.type === SelectItem && el.props?.value === targetValue) {
      label = el.props?.children;
      return;
    }
    if (el.props?.children) {
      const found = findLabelForValue(el.props.children as React.ReactNode, targetValue);
      if (found !== targetValue) label = found;
    }
  });
  return label;
}

// Scan children tree and extract placeholder text from SelectValue
function findPlaceholder(nodes: React.ReactNode): string {
  let ph = "";
  React.Children.forEach(nodes, (child) => {
    if (!React.isValidElement(child)) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const el = child as React.ReactElement<any>;
    if (el.props?.placeholder) { ph = el.props.placeholder as string; return; }
    if (el.props?.children) {
      const found = findPlaceholder(el.props.children as React.ReactNode);
      if (found) ph = found;
    }
  });
  return ph;
}

// Extract content children from SelectContent child recursively
function extractContent(nodes: React.ReactNode): React.ReactNode {
  let content: React.ReactNode = null;
  React.Children.forEach(nodes, (child) => {
    if (!React.isValidElement(child)) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const el = child as React.ReactElement<any>;
    if (el.type === SelectContent) {
      content = el.props?.children as React.ReactNode;
      return;
    }
    if (el.props?.children) {
      const nested = extractContent(el.props.children as React.ReactNode);
      if (nested) content = nested;
    }
  });
  return content;
}

// Extract className from SelectTrigger child recursively
function extractTriggerClassName(nodes: React.ReactNode): string {
  let triggerClass = "";
  React.Children.forEach(nodes, (child) => {
    if (!React.isValidElement(child)) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const el = child as React.ReactElement<any>;
    if (el.type === SelectTrigger && el.props?.className) {
      triggerClass = el.props.className as string;
      return;
    }
    if (el.props?.children) {
      const nested = extractTriggerClassName(el.props.children as React.ReactNode);
      if (nested) triggerClass = nested;
    }
  });
  return triggerClass;
}

// Root Select — renders a full MUI FormControl with items from SelectContent child
const Select = ({ children, value, defaultValue, onValueChange, name, disabled, required }: SelectProps) => {
  const [localValue, setLocalValue] = React.useState(defaultValue ?? "");
  const isControlled = value !== undefined;
  const activeValue = isControlled ? value : localValue;

  const handleChange = (event: SelectChangeEvent<string>) => {
    const val = event.target.value;
    if (!isControlled) setLocalValue(val);
    if (onValueChange) onValueChange(val);
  };

  const placeholder = findPlaceholder(children);
  const contentChildren = extractContent(children);
  const triggerClassName = extractTriggerClassName(children);
  const hasWidth = /\b(?:w-|min-w-|max-w-)/.test(triggerClassName);

  return (
    <FormControl
      size="small"
      fullWidth={!hasWidth}
      className={triggerClassName || undefined}
      sx={hasWidth ? { display: "flex" } : { width: "100%", display: "flex" }}
    >
      <MuiSelect
        value={activeValue ?? ""}
        onChange={handleChange}
        name={name}
        disabled={disabled}
        required={required}
        displayEmpty
        sx={{
          borderRadius: "8px",
          fontSize: "0.875rem",
          bgcolor: "background.paper",
          "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(148,163,184,0.5)" },
          "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "primary.main" },
          "& .MuiSelect-select": { py: 1.25, px: 2 } // Keep height uniform and matching input elements
        }}
        renderValue={(val) => {
          if (!val) return placeholder ? <span style={{ color: "#94a3b8" }}>{placeholder}</span> : "";
          const label = findLabelForValue(contentChildren, val);
          return <>{label}</>;
        }}
      >
        {contentChildren}
      </MuiSelect>
    </FormControl>
  );
};

// Placeholder — value display is handled in MUI renderValue
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const SelectValue = ({ placeholder: _ }: { placeholder?: string }) => null;

// SelectTrigger is a no-op wrapper (MUI renders trigger itself)
const SelectTrigger = ({ children }: { children?: React.ReactNode; className?: string }) => <>{children}</>;
SelectTrigger.displayName = "SelectTrigger";

// SelectContent wraps MenuItem children
const SelectContent = ({ children }: { children?: React.ReactNode; className?: string }) => <>{children}</>;
SelectContent.displayName = "SelectContent";

const SelectGroup = ({ children }: { children?: React.ReactNode }) => <>{children}</>;
SelectGroup.displayName = "SelectGroup";

const SelectLabel = ({ children }: { children?: React.ReactNode; className?: string }) => (
  <ListSubheader sx={{ fontSize: "0.75rem", fontWeight: 700, lineHeight: "2rem", bgcolor: "background.paper" }}>
    {children}
  </ListSubheader>
);
SelectLabel.displayName = "SelectLabel";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const SelectSeparator = ({ className: _ }: { className?: string }) => <Divider sx={{ my: 0.5 }} />;
SelectSeparator.displayName = "SelectSeparator";

const SelectScrollUpButton = () => null;
const SelectScrollDownButton = () => null;

interface SelectItemProps {
  value: string;
  children?: React.ReactNode;
  disabled?: boolean;
  className?: string;
}

const SelectItem = ({ value, children, disabled, ...props }: SelectItemProps & Record<string, any>) => (
  <MenuItem value={value} disabled={disabled} {...props} sx={{ fontSize: "0.875rem", borderRadius: "6px", mx: 0.5 }}>
    {children}
  </MenuItem>
);
SelectItem.displayName = "SelectItem";

export {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectLabel,
  SelectItem,
  SelectSeparator,
  SelectScrollUpButton,
  SelectScrollDownButton,
}
