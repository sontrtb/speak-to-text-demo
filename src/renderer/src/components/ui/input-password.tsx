import * as React from "react"
import { Eye, EyeOff } from "lucide-react"
import { cn } from "@/lib/utils"
import { useVirtualKeyboard } from "@/providers/virtual-keyboard-provider"

function mergeRefs<T>(...refs: (React.Ref<T> | undefined)[]) {
  return (el: T | null) => {
    refs.forEach((ref) => {
      if (typeof ref === "function") ref(el)
      else if (ref) (ref as React.MutableRefObject<T | null>).current = el
    })
  }
}

const InputPassword = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  function InputPassword({ className, onFocus, onBlur, ...props }, ref) {
    const [show, setShow] = React.useState(false)
    const inputRef = React.useRef<HTMLInputElement>(null)
    const virtualKeyboard = useVirtualKeyboard()
    const useVirtualKeypad = Boolean(virtualKeyboard)

    const handleFocus = React.useCallback(
      (e: React.FocusEvent<HTMLInputElement>) => {
        if (virtualKeyboard && useVirtualKeypad && inputRef.current) {
          virtualKeyboard.registerInput(inputRef, { layout: "default" })
        }
        onFocus?.(e)
      },
      [useVirtualKeypad, virtualKeyboard, onFocus]
    )

    const handleBlur = React.useCallback(
      (e: React.FocusEvent<HTMLInputElement>) => {
        onBlur?.(e)
        // Không ẩn bàn phím khi blur — bàn phím chỉ ẩn khi user nhấn ra ngoài (xử lý trong VirtualKeyboardProvider)
      },
      [onBlur]
    )

    return (
      <div className="relative">
        <input
          ref={mergeRefs(inputRef, ref)}
          type={show ? "text" : "password"}
          data-slot="input"
          readOnly={useVirtualKeypad}
          className={cn(
            "file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border-input h-9 w-full min-w-0 rounded-md border bg-input px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
            "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
            "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
            "pr-9",
            className
          )}
          onFocus={handleFocus}
          onBlur={handleBlur}
          {...props}
        />
        <button
          type="button"
          onClick={() => setShow((prev) => !prev)}
          aria-label={show ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
          className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground hover:text-foreground transition-colors disabled:pointer-events-none"
          tabIndex={-1}
          disabled={props.disabled}
        >
          {show ? <EyeOff size={15} /> : <Eye size={15} />}
        </button>
      </div>
    )
  }
)

export { InputPassword }