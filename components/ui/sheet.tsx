"use client"
import * as React from "react"
import { Drawer as MuiDrawer, IconButton } from "@mui/material"
import CloseIcon from "@mui/icons-material/Close"

interface SheetContextValue {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const SheetContext = React.createContext<SheetContextValue>({});

interface SheetProps {
  children?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const Sheet = ({ children, open, onOpenChange }: SheetProps) => {
  const [localOpen, setLocalOpen] = React.useState(false);
  const isControlled = open !== undefined;
  const activeOpen = isControlled ? open : localOpen;
  const setActiveOpen = isControlled ? onOpenChange : setLocalOpen;

  return (
    <SheetContext.Provider value={{ open: activeOpen, onOpenChange: setActiveOpen }}>
      {children}
    </SheetContext.Provider>
  )
}

const SheetTrigger = ({ children }: { children: React.ReactElement<{ onClick?: (e: React.MouseEvent) => void }>; asChild?: boolean }) => {
  const { onOpenChange } = React.useContext(SheetContext);
  return React.cloneElement(children, {
    onClick: (e: React.MouseEvent) => {
      if (children.props.onClick) children.props.onClick(e);
      if (onOpenChange) onOpenChange(true);
    },
  });
}

const SheetPortal = ({ children }: { children?: React.ReactNode }) => <>{children}</>;
const SheetOverlay = () => null;

const SheetClose = ({ children }: { children: React.ReactElement<{ onClick?: (e: React.MouseEvent) => void }>; asChild?: boolean }) => {
  const { onOpenChange } = React.useContext(SheetContext);
  return React.cloneElement(children, {
    onClick: (e: React.MouseEvent) => {
      if (children.props.onClick) children.props.onClick(e);
      if (onOpenChange) onOpenChange(false);
    }
  });
}

interface SheetContentProps {
  children?: React.ReactNode;
  className?: string;
  side?: "left" | "right" | "top" | "bottom";
}

const SheetContent = React.forwardRef<HTMLDivElement, SheetContentProps>(
  ({ children, className, side = "right" }, ref) => {
    const { open, onOpenChange } = React.useContext(SheetContext);
    const anchor = side;
    const hasWidth = !!className && /\b(?:w-|max-w-|sm:max-w-)/.test(className);
    const hasHeight = !!className && /\b(?:h-|max-h-)/.test(className);
    const hasPadding = !!className && /\b(?:p-|px-|py-|pt-|pb-|pl-|pr-)/.test(className);

    return (
      <MuiDrawer
        anchor={anchor}
        open={!!open}
        onClose={() => onOpenChange && onOpenChange(false)}
        slotProps={{
          paper: {
            ref,
            className,
            sx: {
              ...(hasWidth ? {} : { width: anchor === "left" || anchor === "right" ? { xs: "100%", sm: 500 } : "100%" }),
              ...(hasHeight ? {} : { height: anchor === "top" || anchor === "bottom" ? "auto" : "100%", maxHeight: anchor === "top" || anchor === "bottom" ? "90vh" : "100%" }),
              ...(hasPadding ? {} : { p: 4, pt: 6 }),
              boxSizing: "border-box",
              display: "flex",
              flexDirection: "column",
              gap: 2,
              overflowY: "auto",
              borderRadius: 0,
            }
          }
        }}
      >
        <IconButton
          aria-label="close"
          onClick={() => onOpenChange && onOpenChange(false)}
          sx={{
            position: "absolute",
            right: 12,
            top: 12,
            zIndex: 10,
            color: (theme) => theme.palette.grey[500],
          }}
        >
          <CloseIcon />
        </IconButton>
        {children}
      </MuiDrawer>
    )
  }
)
SheetContent.displayName = "SheetContent"

const SheetHeader = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div style={{ display: "flex", flexDirection: "column", gap: "6px", paddingBottom: "16px", borderBottom: "1px solid rgba(226, 232, 240, 0.8)" }} className={className} {...props} />
)
SheetHeader.displayName = "SheetHeader"

const SheetFooter = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div style={{ marginTop: "auto", display: "flex", justifyContent: "flex-end", gap: "12px", paddingTop: "16px", borderTop: "1px solid rgba(226, 232, 240, 0.8)" }} className={className} {...props} />
)
SheetFooter.displayName = "SheetFooter"

const SheetTitle = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} style={{ fontWeight: 700, fontSize: "1.25rem", color: "#0f172a" }} className={className} {...props} />
  )
)
SheetTitle.displayName = "SheetTitle"

const SheetDescription = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} style={{ color: "#64748b", fontSize: "0.875rem", marginTop: "4px" }} className={className} {...props} />
  )
)
SheetDescription.displayName = "SheetDescription"

export {
  Sheet,
  SheetPortal,
  SheetOverlay,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
}
