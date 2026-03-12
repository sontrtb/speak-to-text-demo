import { useEffect } from "react"
import { useNavigate } from "react-router-dom"
import isAuthenticated from "@/lib/is-authenticated"

export function AuthGate({ children }: { children: React.ReactNode }) {
    const navigate = useNavigate()

    useEffect(() => {
        if (!isAuthenticated()) {
            const redirect = window.location.pathname + window.location.search
            navigate(`/sign-in?redirect=${encodeURIComponent(redirect)}`, { replace: true })
        }
    }, [])

    return <>{children}</>
}