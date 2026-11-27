"use client"
import * as React from "react"
import {
  Dialog as MuiDialog,
  DialogTitle as MuiDialogTitle,
  IconButton
} from "@mui/material"
import CloseIcon from "@mui/icons-material/Close"

interface DialogContextValue {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const DialogContext = React.createContext<DialogContextValue>({});

interface DialogProps {
  children?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const Dialog = ({ children, open, onOpenChange }: DialogProps) => {
  const [localOpen, setLocalOpen] = React.useState(false);
  const isControlled = open !== undefined;
  const activeOpen = isControlled ? open : localOpen;
  const setActiveOpen = isControlled ? onOpenChange : setLocalOpen;

  return (
    <DialogContext.Provider value={{ open: activeOpen, onOpenChange: setActiveOpen }}>
      {children}
    </DialogContext.Provider>
  )
}

interface DialogTriggerProps {
  children: React.ReactElement<{ onClick?: (e: React.MouseEvent) => void }>;
  asChild?: boolean;
}

const DialogTrigger = ({ children }: DialogTriggerProps) => {
  const { onOpenChange } = React.useContext(DialogContext);
  return React.cloneElement(children, {
    onClick: (e: React.MouseEvent) => {
      if (children.props.onClick) children.props.onClick(e);
      if (onOpenChange) onOpenChange(true);
    },
  });
}

const DialogPortal = ({ children }: { children?: React.ReactNode }) => <>{children}</>;
const DialogOverlay = () => null;

const DialogClose = ({ children }: { children: React.ReactElement<{ onClick?: (e: React.MouseEvent) => void }>; asChild?: boolean }) => {
  const { onOpenChange } = React.useContext(DialogContext);
  return React.cloneElement(children, {
    onClick: (e: React.MouseEvent) => {
      if (children.props.onClick) children.props.onClick(e);
      if (onOpenChange) onOpenChange(false);
    }
  });
}

interface DialogContentProps {
  children?: React.ReactNode;
  className?: string;
  hideCloseButton?: boolean;
  /** Radix compat: called when user clicks outside or presses Escape. Call e.preventDefault() to block closing. */
  onInteractOutside?: (e: { preventDefault: () => void }) => void;
}

const DialogContent = React.forwardRef<HTMLDivElement, DialogContentProps>(
  ({ children, className, hideCloseButton = false, onInteractOutside }, ref) => {
    const { open, onOpenChange } = React.useContext(DialogContext);
    const hasMaxWidth = !!className && /\b(?:max-w-|sm:max-w-|md:max-w-)/.test(className);
    const hasPadding = !!className && /\b(?:p-|px-|py-|pt-|pb-)/.test(className);
    const hasGap = !!className && /\bgap-/.test(className);

    const handleClose = (_event: object, reason: string) => {
      if (reason === "backdropClick" || reason === "escapeKeyDown") {
        if (onInteractOutside) {
          let prevented = false;
          onInteractOutside({ preventDefault: () => { prevented = true; } });
          if (prevented) return;
        }
      }
      if (onOpenChange) onOpenChange(false);
    };

    return (
      <MuiDialog
        open={!!open}
        onClose={handleClose}
        maxWidth={hasMaxWidth ? false : "sm"}
        fullWidth={!hasMaxWidth}
        slotProps={{
          paper: {
            ref,
            className,
            sx: {
              borderRadius: "16px",
              ...(hasPadding ? {} : { p: 3.5 }),
              display: "flex",
              flexDirection: "column",
              ...(hasGap ? {} : { gap: 2.5 }),
              boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04)",
              boxSizing: "border-box",
              maxHeight: "calc(100vh - 64px)",
              overflowY: "auto",
              width: "100%",
            }
          }
        }}
      >
        {!hideCloseButton && (
          <IconButton
            aria-label="close"
            onClick={() => onOpenChange && onOpenChange(false)}
            sx={{
              position: "absolute",
              right: 16,
              top: 16,
              zIndex: 10,
              color: (theme) => theme.palette.grey[500],
            }}
          >
            <CloseIcon />
          </IconButton>
        )}
        {children}
      </MuiDialog>
    )
  }
)
DialogContent.displayName = "DialogContent"

const DialogHeader = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }} className={className} {...props} />
)
DialogHeader.displayName = "DialogHeader"

const DialogFooter = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    style={{
      display: "flex",
      justifyContent: "flex-end",
      gap: "12px",
      marginTop: "16px",
    }}
    className={className}
    {...props}
  />
)
DialogFooter.displayName = "DialogFooter"

const DialogTitle = React.forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <MuiDialogTitle ref={ref as React.Ref<any>} sx={{ p: 0, fontWeight: 700, fontSize: "1.35rem", color: "text.primary" }} className={className} {...(props as object)} />
  )
)
DialogTitle.displayName = "DialogTitle"

const DialogDescription = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} style={{ color: "#64748b", fontSize: "0.875rem" }} className={className} {...props} />
  )
)
DialogDescription.displayName = "DialogDescription"

export {
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogClose,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
}
