import * as React from "react"

import { cn } from "@/lib/utils"
import { FieldError } from "./field"
import { useVirtualKeyboard } from "@/providers/virtual-keyboard-provider"

interface IInput extends React.ComponentProps<"input"> {
  error?: string
}

function mergeRefs<T>(...refs: (React.Ref<T> | undefined)[]) {
  return (el: T | null) => {
    refs.forEach((ref) => {
      if (typeof ref === "function") ref(el)
      else if (ref) (ref as React.MutableRefObject<T | null>).current = el
    })
  }
}

const Input = React.forwardRef<HTMLInputElement, IInput>(function Input(
  { className, type, error, onFocus, onBlur, ...props },
  ref
) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const virtualKeyboard = useVirtualKeyboard()
  const useVirtualKeypad = Boolean(virtualKeyboard)

  const handleFocus = React.useCallback(
    (e: React.FocusEvent<HTMLInputElement>) => {
      if (virtualKeyboard && useVirtualKeypad && inputRef.current) {
        virtualKeyboard.registerInput(inputRef, {
          type: type ?? undefined,
          layout: type === "number" ? "numeric" : "default",
        })
      }
      onFocus?.(e)
    },
    [useVirtualKeypad, virtualKeyboard, type, onFocus]
  )

  const handleBlur = React.useCallback(
    (e: React.FocusEvent<HTMLInputElement>) => {
      onBlur?.(e)
      // Không ẩn bàn phím khi blur — bàn phím chỉ ẩn khi user nhấn ra ngoài (xử lý trong VirtualKeyboardProvider)
    },
    [onBlur]
  )

  return (
    <>
      <input
        ref={mergeRefs(inputRef, ref)}
        type={type}
        data-slot="input"
        readOnly={useVirtualKeypad}
        className={cn(
          "text-text",
          "file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border-input h-10 w-full min-w-0 rounded-md border bg-input px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
          "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
          "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
          className
        )}
        onFocus={handleFocus}
        onBlur={handleBlur}
        {...props}
      />
      {error && <FieldError className="text-red-400">{error}</FieldError>}
    </>
  )
})

export { Input }