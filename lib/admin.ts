import { getDb, saveDb } from "./db"

export interface SystemStats {
  totalUsers: number
  totalStudents: number
  totalFaculty: number
  totalCourses: number
  totalEnrollments: number
}

export interface UserManagement {
  id: string
  email: string
  first_name: string
  last_name: string
  role: string
  created_at: string
}

export async function getAllUsers(): Promise<UserManagement[]> {
  const db = await getDb()
  const stmt = db.prepare(
    "SELECT id, email, first_name, last_name, role, created_at FROM users ORDER BY created_at DESC",
  )

  const users: UserManagement[] = []
  while (stmt.step()) {
    const row = stmt.getAsObject()
    users.push({
      id: row.id as string,
      email: row.email as string,
      first_name: row.first_name as string,
      last_name: row.last_name as string,
      role: row.role as string,
      created_at: row.created_at as string,
    })
  }
  stmt.free()

  return users
}

export async function getUsersByRole(role: string): Promise<UserManagement[]> {
  const db = await getDb()
  const stmt = db.prepare(
    "SELECT id, email, first_name, last_name, role, created_at FROM users WHERE role = ? ORDER BY created_at DESC",
  )
  stmt.bind([role])

  const users: UserManagement[] = []
  while (stmt.step()) {
    const row = stmt.getAsObject()
    users.push({
      id: row.id as string,
      email: row.email as string,
      first_name: row.first_name as string,
      last_name: row.last_name as string,
      role: row.role as string,
      created_at: row.created_at as string,
    })
  }
  stmt.free()

  return users
}

export async function getSystemStats(): Promise<SystemStats> {
  const db = await getDb()

  // Total users
  const userStmt = db.prepare("SELECT COUNT(*) as count FROM users")
  userStmt.step()
  const userRow = userStmt.getAsObject()
  const totalUsers = (userRow.count as number) || 0
  userStmt.free()

  // Students
  const studentStmt = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'student'")
  studentStmt.step()
  const studentRow = studentStmt.getAsObject()
  const totalStudents = (studentRow.count as number) || 0
  studentStmt.free()

  // Faculty
  const facultyStmt = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'faculty'")
  facultyStmt.step()
  const facultyRow = facultyStmt.getAsObject()
  const totalFaculty = (facultyRow.count as number) || 0
  facultyStmt.free()

  // Courses
  const courseStmt = db.prepare("SELECT COUNT(*) as count FROM courses")
  courseStmt.step()
  const courseRow = courseStmt.getAsObject()
  const totalCourses = (courseRow.count as number) || 0
  courseStmt.free()

  // Enrollments
  const enrollStmt = db.prepare("SELECT COUNT(*) as count FROM enrollments")
  enrollStmt.step()
  const enrollRow = enrollStmt.getAsObject()
  const totalEnrollments = (enrollRow.count as number) || 0
  enrollStmt.free()

  return {
    totalUsers,
    totalStudents,
    totalFaculty,
    totalCourses,
    totalEnrollments,
  }
}

export async function deleteUser(userId: string) {
  const db = await getDb()

  // Delete user enrollments
  const enrollStmt = db.prepare("DELETE FROM enrollments WHERE user_id = ?")
  enrollStmt.bind([userId])
  enrollStmt.step()
  enrollStmt.free()

  // Delete user submissions
  const submitStmt = db.prepare("DELETE FROM submissions WHERE user_id = ?")
  submitStmt.bind([userId])
  submitStmt.step()
  submitStmt.free()

  // Delete user
  const userStmt = db.prepare("DELETE FROM users WHERE id = ?")
  userStmt.bind([userId])
  userStmt.step()
  userStmt.free()

  await saveDb()
}

export async function updateUserRole(userId: string, newRole: string) {
  const db = await getDb()

  const stmt = db.prepare("UPDATE users SET role = ? WHERE id = ?")
  stmt.bind([newRole, userId])
  stmt.step()
  stmt.free()

  await saveDb()
}
