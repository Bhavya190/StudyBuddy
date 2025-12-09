import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { markNotificationAsRead } from "@/lib/notifications"

export async function POST(request: NextRequest, { params }: { params: { notificationId: string } }) {
  try {
    const sessionId = request.cookies.get("session_id")?.value

    if (!sessionId) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
    }

    const session = getSession(sessionId)

    if (!session) {
      return NextResponse.json({ error: "Session expired" }, { status: 401 })
    }

    await markNotificationAsRead(params.notificationId)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error marking notification as read:", error)
    return NextResponse.json({ error: "Failed to mark as read" }, { status: 500 })
  }
}
