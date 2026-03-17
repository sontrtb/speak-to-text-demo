import { useUserStore } from "@/stores/useUserStore";
import { ReactElement, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";

const DEFAULT_EVENTS = ["mousemove", "mousedown", "keydown", "touchstart", "scroll", "click"];

interface LogoutDetectorProps {
  timeout?: number;
  children: ReactElement;
}

function LogoutDetectorProvider({ timeout = 120000, children }: LogoutDetectorProps) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isIdleRef = useRef(false);

  const { clearUser } = useUserStore()

  const navigate = useNavigate()
  const onLogout = () => {
    clearUser()
    navigate("/")
  }

  const reset = useCallback(() => {
    if (isIdleRef.current) isIdleRef.current = false;
    if (timerRef.current) clearTimeout(timerRef.current);

    timerRef.current = setTimeout(() => {
      isIdleRef.current = true;
      onLogout()
    }, timeout);
  }, [timeout]);

  useEffect(() => {
    reset();

    DEFAULT_EVENTS.forEach((e) => document.addEventListener(e, reset, { passive: true }));

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      DEFAULT_EVENTS.forEach((e) => document.removeEventListener(e, reset));
    };
  }, [reset]);

  return children;
}

export default LogoutDetectorProvider;