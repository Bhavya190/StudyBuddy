"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Bell, CheckCircle2, AlertCircle, Info, BookOpen } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

interface Notification {
  id: string
  title: string
  message?: string
  type: string
  read: boolean
  created_at: string
}

interface NotificationCenterProps {
  notifications: Notification[]
  onMarkAsRead: (notificationId: string) => Promise<void>
}

export function NotificationCenter({ notifications, onMarkAsRead }: NotificationCenterProps) {
  const [markingRead, setMarkingRead] = useState<string | null>(null)

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "grade":
        return <CheckCircle2 className="h-5 w-5 text-green-500" />
      case "assignment":
        return <AlertCircle className="h-5 w-5 text-blue-500" />
      case "course_update":
        return <BookOpen className="h-5 w-5 text-purple-500" />
      case "announcement":
        return <Info className="h-5 w-5 text-orange-500" />
      default:
        return <Bell className="h-5 w-5 text-primary" />
    }
  }

  const handleMarkAsRead = async (notificationId: string) => {
    setMarkingRead(notificationId)
    try {
      await onMarkAsRead(notificationId)
    } finally {
      setMarkingRead(null)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5" />
          Notifications ({notifications.filter((n) => !n.read).length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        {notifications.length === 0 ? (
          <div className="text-center py-8">
            <Bell className="h-8 w-8 text-muted-foreground mx-auto mb-2 opacity-50" />
            <p className="text-muted-foreground">No notifications yet</p>
          </div>
        ) : (
          <ScrollArea className="h-[400px] pr-4">
            <div className="space-y-3">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-3 rounded-lg border transition-colors ${
                    notification.read ? "bg-background border-border" : "bg-primary/5 border-primary/20"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {getNotificationIcon(notification.type)}
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm line-clamp-2">{notification.title}</h4>
                      {notification.message && (
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{notification.message}</p>
                      )}
                      <p className="text-xs text-muted-foreground mt-2">
                        {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
                      </p>
                    </div>
                    {!notification.read && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleMarkAsRead(notification.id)}
                        disabled={markingRead === notification.id}
                        className="text-xs"
                      >
                        Mark Read
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  )
}
