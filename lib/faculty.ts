import { getDb, saveDb } from "./db"
import { randomBytes } from "crypto"

export interface CourseStats {
  totalStudents: number
  averageGrade: number
  submissionsPending: number
}

export async function createCourse(
  instructorId: string,
  title: string,
  description: string,
  category: string,
): Promise<string> {
  const db = await getDb()
  const courseId = randomBytes(16).toString("hex")

  const stmt = db.prepare(
    "INSERT INTO courses (id, title, description, instructor_id, category) VALUES (?, ?, ?, ?, ?)",
  )
  stmt.bind([courseId, title, description, instructorId, category])
  stmt.step()
  stmt.free()

  await saveDb()
  return courseId
}

export async function getFacultyCourses(instructorId: string) {
  const db = await getDb()
  const stmt = db.prepare("SELECT * FROM courses WHERE instructor_id = ? ORDER BY created_at DESC")
  stmt.bind([instructorId])

  const courses: any[] = []
  while (stmt.step()) {
    const row = stmt.getAsObject()
    courses.push({
      id: row.id,
      title: row.title,
      description: row.description,
      category: row.category,
      created_at: row.created_at,
    })
  }
  stmt.free()

  return courses
}

export async function getCourseStats(courseId: string): Promise<CourseStats> {
  const db = await getDb()

  // Get total students
  const enrollStmt = db.prepare("SELECT COUNT(*) as count FROM enrollments WHERE course_id = ?")
  enrollStmt.bind([courseId])
  enrollStmt.step()
  const enrollRow = enrollStmt.getAsObject()
  const totalStudents = (enrollRow.count as number) || 0
  enrollStmt.free()

  // Get pending submissions
  const submitStmt = db.prepare(
    "SELECT COUNT(*) as count FROM submissions WHERE assignment_id IN (SELECT id FROM assignments WHERE course_id = ?) AND grade IS NULL",
  )
  submitStmt.bind([courseId])
  submitStmt.step()
  const submitRow = submitStmt.getAsObject()
  const submissionsPending = (submitRow.count as number) || 0
  submitStmt.free()

  return {
    totalStudents,
    averageGrade: 0,
    submissionsPending,
  }
}

export async function getCourseEnrollments(courseId: string) {
  const db = await getDb()
  const stmt = db.prepare(
    `SELECT e.*, u.first_name, u.last_name, u.email FROM enrollments e
     JOIN users u ON e.user_id = u.id
     WHERE e.course_id = ?
     ORDER BY e.enrolled_at DESC`,
  )
  stmt.bind([courseId])

  const enrollments: any[] = []
  while (stmt.step()) {
    const row = stmt.getAsObject()
    enrollments.push({
      id: row.id,
      user_id: row.user_id,
      first_name: row.first_name,
      last_name: row.last_name,
      email: row.email,
      progress: row.progress,
      enrolled_at: row.enrolled_at,
    })
  }
  stmt.free()

  return enrollments
}

export async function createAssignment(
  courseId: string,
  title: string,
  description: string,
  dueDate: string,
): Promise<string> {
  const db = await getDb()
  const assignmentId = randomBytes(16).toString("hex")

  const stmt = db.prepare(
    "INSERT INTO assignments (id, course_id, title, description, due_date) VALUES (?, ?, ?, ?, ?)",
  )
  stmt.bind([assignmentId, courseId, title, description, dueDate])
  stmt.step()
  stmt.free()

  await saveDb()
  return assignmentId
}

export async function getCourseAssignments(courseId: string) {
  const db = await getDb()
  const stmt = db.prepare("SELECT * FROM assignments WHERE course_id = ? ORDER BY due_date ASC")
  stmt.bind([courseId])

  const assignments: any[] = []
  while (stmt.step()) {
    const row = stmt.getAsObject()
    assignments.push({
      id: row.id,
      title: row.title,
      description: row.description,
      due_date: row.due_date,
      created_at: row.created_at,
    })
  }
  stmt.free()

  return assignments
}

export async function getAssignmentSubmissions(assignmentId: string) {
  const db = await getDb()
  const stmt = db.prepare(
    `SELECT s.*, u.first_name, u.last_name FROM submissions s
     JOIN users u ON s.user_id = u.id
     WHERE s.assignment_id = ?
     ORDER BY s.submitted_at DESC`,
  )
  stmt.bind([assignmentId])

  const submissions: any[] = []
  while (stmt.step()) {
    const row = stmt.getAsObject()
    submissions.push({
      id: row.id,
      user_id: row.user_id,
      first_name: row.first_name,
      last_name: row.last_name,
      submission_text: row.submission_text,
      submitted_at: row.submitted_at,
      grade: row.grade,
      feedback: row.feedback,
    })
  }
  stmt.free()

  return submissions
}

export async function gradeSubmission(submissionId: string, grade: number, feedback: string) {
  const db = await getDb()

  const stmt = db.prepare("UPDATE submissions SET grade = ?, feedback = ? WHERE id = ?")
  stmt.bind([grade, feedback, submissionId])
  stmt.step()
  stmt.free()

  await saveDb()
}
