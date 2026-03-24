import * as React from "react"
import ReactModal from "react-modal"
import { XIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

ReactModal.setAppElement("#root")

// ─── Context ────────────────────────────────────────────────────────────────

type DialogContextValue = {
  open: boolean
  setOpen: (open: boolean) => void
}

const DialogContext = React.createContext<DialogContextValue>({
  open: false,
  setOpen: () => {},
})

// ─── Dialog (root) ──────────────────────────────────────────────────────────

function Dialog({
  open: openProp,
  onOpenChange,
  defaultOpen = false,
  children,
}: {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  defaultOpen?: boolean
  children?: React.ReactNode
}) {
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen)
  const isControlled = openProp !== undefined
  const open = isControlled ? openProp! : internalOpen

  const setOpen = React.useCallback(
    (value: boolean) => {
      if (!isControlled) setInternalOpen(value)
      onOpenChange?.(value)
    },
    [isControlled, onOpenChange],
  )

  return (
    <DialogContext.Provider value={{ open, setOpen }}>
      {children}
    </DialogContext.Provider>
  )
}

// ─── DialogTrigger ──────────────────────────────────────────────────────────

function DialogTrigger({
  children,
  asChild,
  ...props
}: React.ComponentProps<"button"> & { asChild?: boolean }) {
  const { setOpen } = React.useContext(DialogContext)

  if (asChild && React.isValidElement(children)) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const child = children as React.ReactElement<any>
    return React.cloneElement(child, {
      onClick: (e: React.MouseEvent) => {
        child.props.onClick?.(e)
        setOpen(true)
      },
    })
  }

  return (
    <button data-slot="dialog-trigger" {...props} onClick={() => setOpen(true)}>
      {children}
    </button>
  )
}

// ─── DialogPortal (no-op — kept for API compatibility) ──────────────────────

function DialogPortal({ children }: { children?: React.ReactNode }) {
  return <>{children}</>
}

// ─── DialogOverlay (no-op — react-modal handles the overlay) ────────────────

function DialogOverlay({ className: _className }: { className?: string }) {
  return null
}

// ─── DialogClose ────────────────────────────────────────────────────────────

function DialogClose({
  children,
  asChild,
  ...props
}: React.ComponentProps<"button"> & { asChild?: boolean }) {
  const { setOpen } = React.useContext(DialogContext)

  if (asChild && React.isValidElement(children)) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const child = children as React.ReactElement<any>
    return React.cloneElement(child, {
      onClick: (e: React.MouseEvent) => {
        child.props.onClick?.(e)
        setOpen(false)
      },
    })
  }

  return (
    <button data-slot="dialog-close" {...props} onClick={() => setOpen(false)}>
      {children}
    </button>
  )
}

// ─── DialogContent ──────────────────────────────────────────────────────────

function DialogContent({
  className,
  children,
  showCloseButton = true,
}: {
  className?: string
  children?: React.ReactNode
  showCloseButton?: boolean
}) {
  const { open, setOpen } = React.useContext(DialogContext)

  return (
    <ReactModal
      isOpen={open}
      onRequestClose={() => setOpen(false)}
      shouldFocusAfterRender={false}
      shouldReturnFocusAfterClose={false}
      // Disable react-modal default inline styles so Tailwind classes take full control
      style={{ content: {}, overlay: {} }}
      overlayClassName="fixed inset-0 z-50 bg-black/50 flex items-center justify-center"
      className={cn(
        "bg-card backdrop-blur-lg relative grid w-full max-w-[calc(100%-2rem)] gap-4 rounded-lg border p-6 shadow-lg outline-none sm:max-w-lg focus:outline-none",
        className,
      )}
    >
      {/* data-slot is used by VirtualKeyboardProvider to detect inputs inside dialog */}
      <div data-slot="dialog-content">
        {children}
      </div>
      {showCloseButton && (
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="ring-offset-background focus:ring-ring absolute top-4 right-4 rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"
        >
          <XIcon />
          <span className="sr-only">Close</span>
        </button>
      )}
    </ReactModal>
  )
}

// ─── DialogHeader ────────────────────────────────────────────────────────────

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex flex-col gap-2 text-center sm:text-left mb-4", className)}
      {...props}
    />
  )
}

// ─── DialogFooter ────────────────────────────────────────────────────────────

function DialogFooter({
  className,
  showCloseButton = false,
  children,
  ...props
}: React.ComponentProps<"div"> & { showCloseButton?: boolean }) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn("flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className)}
      {...props}
    >
      {children}
      {showCloseButton && (
        <DialogClose asChild>
          <Button variant="outline">Close</Button>
        </DialogClose>
      )}
    </div>
  )
}

// ─── DialogTitle ─────────────────────────────────────────────────────────────

function DialogTitle({ className, ...props }: React.ComponentProps<"h2">) {
  return (
    <h2
      data-slot="dialog-title"
      className={cn("text-lg leading-none font-semibold text-text", className)}
      {...props}
    />
  )
}

// ─── DialogDescription ───────────────────────────────────────────────────────

function DialogDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="dialog-description"
      className={cn("text-muted-foreground text-sm", className)}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
}
