"use client"
import * as React from "react"
import { Tabs as MuiTabs, Tab as MuiTab, Box } from "@mui/material"

interface TabsContextValue {
  value?: string;
  onValueChange?: (val: string) => void;
}

const TabsContext = React.createContext<TabsContextValue>({});

interface TabsProps extends React.HTMLAttributes<HTMLDivElement> {
  defaultValue?: string;
  value?: string;
  onValueChange?: (val: string) => void;
}

const Tabs = ({ children, defaultValue, value, onValueChange, ...props }: TabsProps) => {
  const [localValue, setLocalValue] = React.useState(defaultValue || "");
  const isControlled = value !== undefined;
  const activeValue = isControlled ? value : localValue;
  const setActiveValue = isControlled ? onValueChange : setLocalValue;

  return (
    <TabsContext.Provider value={{ value: activeValue, onValueChange: setActiveValue }}>
      <Box sx={{ width: "100%" }} {...props}>
        {children}
      </Box>
    </TabsContext.Provider>
  )
}

interface TabsListProps extends Omit<React.ComponentPropsWithoutRef<typeof MuiTabs>, "value" | "onChange"> {
  children?: React.ReactNode;
}

const TabsList = ({ children, className, ...props }: TabsListProps) => {
  const { value, onValueChange } = React.useContext(TabsContext);
  const hasHeight = !!className && /\b(?:h-|min-h-)/.test(className);
  const isGrid = !!className && /\bgrid\b/.test(className);

  return (
    <MuiTabs
      value={value}
      onChange={(_, val: string) => onValueChange && onValueChange(val)}
      variant={isGrid ? "fullWidth" : "scrollable"}
      scrollButtons="auto"
      allowScrollButtonsMobile
      className={className}
      sx={{
        borderBottom: 1,
        borderColor: "divider",
        mb: 2,
        ...(hasHeight ? { minHeight: "auto" } : { minHeight: 40, height: 40 }),
        "& .MuiTabs-indicator": {
          height: 3,
          borderRadius: "3px 3px 0 0",
        },
        ...(isGrid
          ? {
              "& .MuiTabs-flexContainer": {
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(0, 1fr))",
              },
            }
          : {}),
      }}
      {...props}
    >
      {children}
    </MuiTabs>
  )
}

interface TabsTriggerProps extends Omit<React.ComponentPropsWithoutRef<typeof MuiTab>, "value" | "label" | "children"> {
  value: string;
  children?: React.ReactNode;
}

const TabsTrigger = React.forwardRef<any, TabsTriggerProps>(
  ({ className, value, children, ...props }, ref) => {
    const context = React.useContext(TabsContext);
    const isActive = context.value === value;
    const hasHeight = !!className && /\b(?:h-|min-h-)/.test(className);
    const hasPadding = !!className && /\b(?:p-|px-|py-|pt-|pb-)/.test(className);

    return (
      <MuiTab
        value={value}
        label={children}
        ref={ref}
        data-state={isActive ? "active" : "inactive"}
        className={className}
        sx={{
          textTransform: "none",
          fontWeight: 600,
          minWidth: "auto",
          ...(hasHeight ? { minHeight: "auto" } : { minHeight: 40, height: 40 }),
          ...(hasPadding ? {} : { px: { xs: 2, sm: 3 }, py: 0 }),
          ...(isActive ? { color: "primary.main" } : {}),
        }}
        {...props}
      />
    );
  }
)
TabsTrigger.displayName = "TabsTrigger"

interface TabsContentProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string;
}

const TabsContent = ({ className, value, children, ...props }: TabsContentProps) => {
  const context = React.useContext(TabsContext);
  const active = context.value === value;

  if (!active) return null;
  return (
    <Box role="tabpanel" className={className} {...props}>
      {children}
    </Box>
  )
}
TabsContent.displayName = "TabsContent"

export { Tabs, TabsList, TabsTrigger, TabsContent }
