"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Sidebar } from "@/components/sidebar"
import { NotificationCenter } from "@/components/notification-center"
import { Loader2 } from "lucide-react"

interface Notification {
  id: string
  title: string
  message?: string
  type: string
  read: boolean
  created_at: string
}

export default function NotificationsPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [userData, setUserData] = useState<any>(null)
  const [notifications, setNotifications] = useState<Notification[]>([])

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)

      // Get current user
      const userResponse = await fetch("/api/auth/me")
      if (!userResponse.ok) {
        router.push("/")
        return
      }
      const user = await userResponse.json()
      setUserData(user)

      // Get notifications
      const notifResponse = await fetch("/api/notifications")
      if (notifResponse.ok) {
        const notifs = await notifResponse.json()
        setNotifications(notifs)
      }
    } catch (err) {
      console.error("Error fetching data:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleMarkAsRead = async (notificationId: string) => {
    try {
      const response = await fetch(`/api/notifications/${notificationId}/read`, { method: "POST" })
      if (response.ok) {
        setNotifications((prev) => prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n)))
      }
    } catch (err) {
      console.error("Error marking as read:", err)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar role="student" userName={`${userData?.first_name} ${userData?.last_name}`} />

      <main className="flex-1 flex flex-col">
        <header className="border-b border-border bg-card px-6 py-4">
          <h1 className="text-2xl font-bold">Notifications</h1>
          <p className="text-muted-foreground">Stay updated with your learning progress</p>
        </header>

        <div className="flex-1 overflow-auto p-6">
          <div className="max-w-2xl">
            <NotificationCenter notifications={notifications} onMarkAsRead={handleMarkAsRead} />
          </div>
        </div>
      </main>
    </div>
  )
}
