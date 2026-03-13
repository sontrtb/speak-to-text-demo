"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import SimpleKeyboard from "react-simple-keyboard"

const DIALOG_CONTENT_SELECTOR = '[data-slot="dialog-content"]'

export type KeyboardLayout = "default" | "shift" | "numeric"

type ActiveInput = {
  ref: React.RefObject<HTMLInputElement | null>
  value: string
  setValue: (v: string) => void
  layout?: KeyboardLayout
  type?: string
}

const VirtualKeyboardContext = React.createContext<{
  registerInput: (ref: React.RefObject<HTMLInputElement | null>, options?: { layout?: KeyboardLayout; type?: string }) => void
  unregisterInput: () => void
} | null>(null)

export function useVirtualKeyboard() {
  return React.useContext(VirtualKeyboardContext)
}

export function VirtualKeyboardProvider({ children }: { children: React.ReactNode }) {
  const [activeInput, setActiveInput] = React.useState<ActiveInput | null>(null)
  const keyboardRef = React.useRef<{ setInput: (v: string) => void } | null>(null)
  const keyboardValueRef = React.useRef("")
  const [keyboardLayout, setKeyboardLayout] = React.useState<KeyboardLayout>("default")

  const registerInput = React.useCallback(
    (ref: React.RefObject<HTMLInputElement | null>, options?: { layout?: KeyboardLayout; type?: string }) => {
      if (!ref?.current) return
      const value = ref.current.value ?? ""
      keyboardValueRef.current = value
      const layout = options?.layout ?? (options?.type === "number" || options?.type === "numeric" ? "numeric" : "default")
      setKeyboardLayout(layout)
      setActiveInput({
        ref,
        value,
        setValue: (v: string) => {
          if (!ref.current) return
          const input = ref.current
          const nativeSetter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set
          if (nativeSetter) {
            nativeSetter.call(input, v)
            input.dispatchEvent(new Event("input", { bubbles: true }))
          } else {
            input.value = v
            input.dispatchEvent(new Event("input", { bubbles: true }))
          }
        },
        layout,
        type: options?.type,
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

  // Chỉ ẩn bàn phím khi user nhấn/chạm ra ngoài (không ẩn khi blur vì nhấn phím cũng gây blur)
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
      activeInput?.setValue(input)
      // Cập nhật qua ref, không setState để tránh re-render sớm → form chưa kịp nhận "input" event, value bị ghi đè thiếu ký tự cuối
      keyboardValueRef.current = input
      keyboardRef.current?.setInput(input)
    },
    [activeInput]
  )

  const onKeyPress = React.useCallback(
    (button: string) => {
      if (button === "{shift}" || button === "{lock}") {
        setKeyboardLayout((prev) => (prev === "default" ? "shift" : "default"))
      }
    },
    []
  )

  React.useEffect(() => {
    if (activeInput?.ref.current && keyboardRef.current) {
      keyboardRef.current.setInput(activeInput.value)
    }
  }, [activeInput?.value])

  const display = activeInput ? "block" : "none"
  const layoutName =
    activeInput?.layout === "numeric" ? "numeric" : keyboardLayout === "shift" ? "shift" : "default"

  // Khi input đang focus nằm trong modal → render bàn phím BÊN TRONG dialog content để click phím không bị coi là "outside" → modal không đóng
  const portalContainer =
    activeInput?.ref.current?.closest(DIALOG_CONTENT_SELECTOR) ?? null

  const keyboardMarkup = (
    <div
      ref={wrapperRef}
      className={`virtual-keyboard-wrapper${portalContainer ? " virtual-keyboard-wrapper--in-dialog" : ""}`}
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
            "@ . {space}",
          ],
          shift: [
            "1 2 3 4 5 6 7 8 9 0 {bksp}",
            "Q W E R T Y U I O P",
            "A S D F G H J K L",
            "{shift} Z X C V B N M {shift}",
            "@ . {space}",
          ],
          numeric: [
            "1 2 3",
            "4 5 6",
            "7 8 9",
            ". 0 {bksp}",
          ],
        }}
        display={{
          "{bksp}": "⌫",
          "{shift}": "⇧",
          "{lock}": "⇧",
          "{space}": "Space",
        }}
        theme="hg-theme-default"
        physicalKeyboardHighlight={false}
      />
    </div>
  )

  // Đẩy nội dung app lên khi bàn phím hiện (padding-bottom = chiều cao bàn phím) — chỉ khi bàn phím gắn dưới body
  React.useEffect(() => {
    if (!activeInput || !wrapperRef.current) {
      document.body.style.paddingBottom = ""
      return
    }
    // Không đẩy body khi bàn phím nằm trong modal (tránh double scroll)
    if (portalContainer) return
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
  }, [activeInput, portalContainer])

  return (
    <VirtualKeyboardContext.Provider value={{ registerInput, unregisterInput }}>
      {children}
      {portalContainer
        ? createPortal(keyboardMarkup, portalContainer as HTMLElement)
        : keyboardMarkup}
    </VirtualKeyboardContext.Provider>
  )
}
