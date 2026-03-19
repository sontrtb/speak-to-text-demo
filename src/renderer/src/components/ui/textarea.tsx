import * as React from "react"

import { cn } from "@/lib/utils"
import { FieldError } from "./field"
import { useVirtualKeyboard } from "@/providers/virtual-keyboard-provider"

interface ITextarea extends React.ComponentProps<"textarea"> {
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

const Textarea = React.forwardRef<HTMLTextAreaElement, ITextarea>(function Textarea(
  { className, error, onFocus, onBlur, ...props },
  ref
) {
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)
  const virtualKeyboard = useVirtualKeyboard()
  const useVirtualKeypad = Boolean(virtualKeyboard)

  const handleFocus = React.useCallback(
    (e: React.FocusEvent<HTMLTextAreaElement>) => {
      if (virtualKeyboard && textareaRef.current) {
        virtualKeyboard.registerInput(textareaRef, { inputTag: "textarea" })
      }
      onFocus?.(e)
    },
    [virtualKeyboard, onFocus]
  )

  const handleBlur = React.useCallback(
    (e: React.FocusEvent<HTMLTextAreaElement>) => {
      onBlur?.(e)
    },
    [onBlur]
  )

  return (
    <>
      <textarea
        ref={mergeRefs(textareaRef, ref)}
        data-slot="textarea"
        readOnly={useVirtualKeypad}
        className={cn(
          "border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:bg-input/30 flex field-sizing-content min-h-16 w-full rounded-md border bg-input px-3 py-2 text-text shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
          className
        )}
        onFocus={handleFocus}
        onBlur={handleBlur}
        {...props}
      />
      {error && <FieldError>{error}</FieldError>}
    </>
  )
})

export { Textarea }
