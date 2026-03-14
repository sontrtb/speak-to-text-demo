import * as React from "react"
import SimpleKeyboard from "react-simple-keyboard"

export type KeyboardLayout = "default" | "shift" | "numeric"

type VisualLayout = "default" | "shift"

type InputLikeElement = HTMLInputElement | HTMLTextAreaElement

type ActiveInput = {
  ref: React.RefObject<InputLikeElement | null>
  value: string
  setValue: (v: string) => void
  layout: KeyboardLayout
  inputTag: "input" | "textarea"
}

const VirtualKeyboardContext = React.createContext<{
  registerInput: (
    ref: React.RefObject<InputLikeElement | null>,
    options?: { layout?: KeyboardLayout; type?: string; inputTag?: "input" | "textarea" }
  ) => void
  unregisterInput: () => void
} | null>(null)

export function useVirtualKeyboard() {
  return React.useContext(VirtualKeyboardContext)
}

const isWebMode = import.meta.env.VITE_MODE === "web"

export function VirtualKeyboardProvider({ children }: { children: React.ReactNode }) {
  const [activeInput, setActiveInput] = React.useState<ActiveInput | null>(null)
  const keyboardRef = React.useRef<{ setInput: (v: string) => void } | null>(null)
  const keyboardValueRef = React.useRef("")
  const [keyboardLayout, setKeyboardLayout] = React.useState<VisualLayout>("default")

  const registerInput = React.useCallback(
    (
      ref: React.RefObject<InputLikeElement | null>,
      options?: { layout?: KeyboardLayout; type?: string; inputTag?: "input" | "textarea" }
    ) => {
      if (!ref?.current) return
      const value = ref.current.value ?? ""
      keyboardValueRef.current = value
      const layout =
        options?.layout ?? (options?.type === "number" || options?.type === "numeric" ? "numeric" : "default")
      setKeyboardLayout("default")
      setActiveInput({
        ref,
        value,
        setValue: (v: string) => {
          if (!ref.current) return
          const el = ref.current
          const proto =
            el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype
          const nativeSetter = Object.getOwnPropertyDescriptor(proto, "value")?.set
          if (nativeSetter) {
            nativeSetter.call(el, v)
          } else {
            el.value = v
          }
          el.dispatchEvent(new Event("input", { bubbles: true }))
        },
        layout,
        inputTag: options?.inputTag ?? "input",
      })
    },
    []
  )

  const unregisterInput = React.useCallback(() => {
    setActiveInput(null)
  }, [])

  const activeInputRef = React.useRef<ActiveInput | null>(null)
  activeInputRef.current = activeInput
  const wrapperRef = React.useRef<HTMLDivElement>(null)

  // Ẩn bàn phím khi user nhấn/chạm ra ngoài keyboard và ngoài ô input đang active
  React.useEffect(() => {
    const handler = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node
      if (!activeInputRef.current) return
      if (wrapperRef.current?.contains(target)) return
      const inputEl = activeInputRef.current.ref.current
      if (inputEl && (target === inputEl || inputEl.contains(target))) return
      setActiveInput(null)
    }
    document.addEventListener("mousedown", handler)
    document.addEventListener("touchstart", handler, { passive: true })
    return () => {
      document.removeEventListener("mousedown", handler)
      document.removeEventListener("touchstart", handler)
    }
  }, [])

  const onChange = React.useCallback(
    (input: string) => {
      keyboardValueRef.current = input
      activeInput?.setValue(input)
      // Refocus input và đặt cursor về cuối sau mỗi lần nhấn phím
      const el = activeInput?.ref.current
      if (el) {
        requestAnimationFrame(() => {
          el.focus({ preventScroll: true })
          el.setSelectionRange(input.length, input.length)
        })
      }
    },
    [activeInput]
  )

  const onKeyPress = React.useCallback((button: string) => {
    if (button === "{shift}" || button === "{lock}") {
      setKeyboardLayout((prev) => (prev === "shift" ? "default" : "shift"))
    }
  }, [])

  // Khi input được đăng ký, đồng bộ giá trị và focus
  React.useEffect(() => {
    if (!activeInput?.ref.current) return
    keyboardRef.current?.setInput(activeInput.value)
    const el = activeInput.ref.current
    requestAnimationFrame(() => {
      el.focus({ preventScroll: true })
      const len = el.value.length
      el.setSelectionRange(len, len)
    })
  }, [activeInput])

  const display = activeInput ? "block" : "none"
  const isTextarea = activeInput?.inputTag === "textarea"
  const layoutName = activeInput?.layout === "numeric" ? "numeric" : keyboardLayout

  const spaceRow = isTextarea
    ? ", . - @ {space} {enter}"
    : ", . - @ {space}"

  const keyboardMarkup = (
    <div
      ref={wrapperRef}
      className="virtual-keyboard-wrapper"
      style={{ display }}
      onPointerDown={(e) => e.preventDefault()}
    >
      <SimpleKeyboard
        keyboardRef={(r) => {
          keyboardRef.current = r as { setInput: (v: string) => void } | null
        }}
        onChange={onChange}
        onKeyPress={onKeyPress}
        input={keyboardValueRef.current}
        layoutName={layoutName}
        layout={{
          default: [
            "1 2 3 4 5 6 7 8 9 0 {bksp}",
            "q w e r t y u i o p",
            "a s d f g h j k l",
            "{shift} z x c v b n m {shift}",
            spaceRow,
          ],
          shift: [
            "1 2 3 4 5 6 7 8 9 0 {bksp}",
            "Q W E R T Y U I O P",
            "A S D F G H J K L",
            "{shift} Z X C V B N M {shift}",
            spaceRow,
          ],
          numeric: ["1 2 3", "4 5 6", "7 8 9", ". 0 {bksp}"],
        }}
        display={{
          "{bksp}": "⌫",
          "{shift}": "⇧",
          "{lock}": "⇧",
          "{space}": "Space",
          "{enter}": "↵",
        }}
        theme="hg-theme-default"
        physicalKeyboardHighlight={false}
      />
    </div>
  )

  // Đẩy nội dung trang lên khi bàn phím hiện — bỏ qua khi input nằm trong dialog (tránh layout shift)
  React.useEffect(() => {
    if (!activeInput || !wrapperRef.current) {
      document.body.style.paddingBottom = ""
      return
    }
    const isInDialog = Boolean(
      activeInput.ref.current?.closest("[data-slot='dialog-content'],[data-slot='sheet-content']")
    )
    if (isInDialog) {
      document.body.style.paddingBottom = ""
      return
    }
    const el = wrapperRef.current
    const ro = new ResizeObserver(() => {
      document.body.style.paddingBottom = `${el.offsetHeight}px`
    })
    ro.observe(el)
    document.body.style.paddingBottom = `${el.offsetHeight}px`
    return () => {
      ro.disconnect()
      document.body.style.paddingBottom = ""
    }
  }, [activeInput])

  const contextValue = isWebMode ? null : { registerInput, unregisterInput }

  return (
    <VirtualKeyboardContext.Provider value={contextValue}>
      {children}
      {!isWebMode && keyboardMarkup}
    </VirtualKeyboardContext.Provider>
  )
}
