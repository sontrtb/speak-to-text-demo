import { HubConnectionBuilder } from '@microsoft/signalr'
import { useEffect, useRef } from 'react'
import { INotificationData, useNotificationStore } from '@/stores/use-notification-store'

function useNotification(meetingId: string, username?: string) {
  const { emit } = useNotificationStore()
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

    const handleNotification = (data: INotificationData) => {
      console.log("noti", data)
      if (data.meetingId === meetingId) {
        emit(data)
      }
    }

    connection.start().then(() => {
      console.log('START Notification')
      connection.on('ReceiveNotification', handleNotification)
    })

    return () => {
      if (connectionRef.current) {
        console.log('CLEANUP Notification')
        connectionRef.current.off('ReceiveNotification', handleNotification)
        connectionRef.current.stop()
      }
    }
  }, [username])
}

export default useNotification