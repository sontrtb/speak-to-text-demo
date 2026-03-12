import { Outlet } from 'react-router-dom'
import { AuthGate } from '@/providers/auth-provider'
import useNotification from '@/hooks/use-notification'
import { useUserStore } from '@/stores/useUserStore'
import { getRightOfUser } from '@/apis/auth'
import { useEffect } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useRightStore } from '@/stores/useRightStore'
import { accountDetail } from '@/apis/profile'

export default function AuthenticatedLayout() {
    const { user, setUser } = useUserStore()

    useNotification(user?.accountInfo.userName)

    const { setRight } = useRightStore()

    const getRightOfUserMutation = useMutation({
        mutationFn: getRightOfUser,
        onSuccess: (res) => {
            if (res.data)
                setRight(res.data)
        }
    })

    const getAccountDetailMutation = useMutation({
        mutationFn: accountDetail,
        onSuccess: (res) => {
            if (res.data) {
                const newUser = {...user!, accountDetail: res.data}
                setUser(newUser)
            }
        }
    })

    useEffect(() => {
        if (user?.accountInfo.userName) {
            getRightOfUserMutation.mutate(user.accountInfo.userName)
            getAccountDetailMutation.mutate(user.accountInfo.userName)
        }
    }, [user?.accountInfo.userName])

    return (
        <AuthGate>
            <main className="flex flex-col flex-1 min-w-0">
                <Outlet />
            </main>
        </AuthGate>
    )
}
