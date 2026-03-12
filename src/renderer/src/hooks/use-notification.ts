import { HubConnectionBuilder, HubConnectionState } from '@microsoft/signalr'
import { useEffect, useRef } from 'react'
import { useNotificationStore } from '@/stores/useNotificationStore'

function useNotification(username?: string) {
  const {emit} = useNotificationStore()
  const connectionRef = useRef<any>(null)

  useEffect(() => {
    if (!username) return

    const connection = new HubConnectionBuilder()
      .withUrl(
        `${import.meta.env.VITE_API_URL}/Hub/Notification?username=${username}`,
        { withCredentials: true }
      )
      .withAutomaticReconnect()
      .build()

    connectionRef.current = connection

    connection.start().then(() => {
      console.log('START Notification')

      connection.on('ReceiveNotification', (data) => {
        console.log("noti", data)
        emit(data)
      })
    })

    return () => {
      if (
        connectionRef.current &&
        connectionRef.current.state === HubConnectionState.Connected
      ) {
        console.log('STOP Notification')
        connectionRef.current.stop()
      }
    }
  }, [username, emit])
}

export default useNotification