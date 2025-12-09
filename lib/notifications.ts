import { getDb, saveDb } from "./db"
import { randomBytes } from "crypto"

export interface Notification {
  id: string
  user_id: string
  title: string
  message?: string
  type: "course_update" | "assignment" | "grade" | "announcement"
  read: boolean
  created_at: string
}

export async function createNotification(
  userId: string,
  title: string,
  message: string,
  type: "course_update" | "assignment" | "grade" | "announcement",
): Promise<string> {
  const db = await getDb()
  const notificationId = randomBytes(16).toString("hex")

  const stmt = db.prepare(
    "INSERT INTO notifications (id, user_id, title, message, type, read) VALUES (?, ?, ?, ?, ?, ?)",
  )
  stmt.bind([notificationId, userId, title, message, type, false])
  stmt.step()
  stmt.free()

  await saveDb()
  return notificationId
}

export async function getUserNotifications(userId: string, limit = 20): Promise<Notification[]> {
  const db = await getDb()
  const stmt = db.prepare("SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT ?")
  stmt.bind([userId, limit])

  const notifications: Notification[] = []
  while (stmt.step()) {
    const row = stmt.getAsObject()
    notifications.push({
      id: row.id as string,
      user_id: row.user_id as string,
      title: row.title as string,
      message: row.message as string,
      type: row.type as any,
      read: Boolean(row.read),
      created_at: row.created_at as string,
    })
  }
  stmt.free()

  return notifications
}

export async function markNotificationAsRead(notificationId: string) {
  const db = await getDb()

  const stmt = db.prepare("UPDATE notifications SET read = true WHERE id = ?")
  stmt.bind([notificationId])
  stmt.step()
  stmt.free()

  await saveDb()
}

export async function getUnreadCount(userId: string): Promise<number> {
  const db = await getDb()
  const stmt = db.prepare("SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND read = false")
  stmt.bind([userId])

  let count = 0
  if (stmt.step()) {
    const row = stmt.getAsObject()
    count = (row.count as number) || 0
  }
  stmt.free()

  return count
}

export async function broadcastNotificationToCourseStudents(
  courseId: string,
  title: string,
  message: string,
  type: "course_update" | "assignment" | "grade" | "announcement",
) {
  const db = await getDb()

  // Get all students enrolled in the course
  const stmt = db.prepare("SELECT DISTINCT user_id FROM enrollments WHERE course_id = ?")
  stmt.bind([courseId])

  const studentIds: string[] = []
  while (stmt.step()) {
    const row = stmt.getAsObject()
    studentIds.push(row.user_id as string)
  }
  stmt.free()

  // Create notification for each student
  for (const studentId of studentIds) {
    await createNotification(studentId, title, message, type)
  }
}
