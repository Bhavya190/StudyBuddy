import { getDb } from "./db"

export interface StudentProgress {
  user_id: string
  first_name: string
  last_name: string
  email: string
  enrollments_count: number
  average_progress: number
  quizzes_taken: number
  average_score: number
}

export interface CourseAnalytics {
  course_id: string
  title: string
  total_students: number
  average_progress: number
  quiz_completion_rate: number
  assignments_submitted: number
  assignments_pending: number
}

export interface UserAnalytics {
  user_id: string
  courses_enrolled: number
  average_progress: number
  quizzes_taken: number
  average_quiz_score: number
  assignments_submitted: number
  last_active: string
}

export async function getStudentProgress(): Promise<StudentProgress[]> {
  const db = await getDb()

  const stmt = db.prepare(
    `SELECT u.id as user_id, u.first_name, u.last_name, u.email,
            COUNT(DISTINCT e.course_id) as enrollments_count,
            AVG(e.progress) as average_progress
     FROM users u
     LEFT JOIN enrollments e ON u.id = e.user_id
     WHERE u.role = 'student'
     GROUP BY u.id
     ORDER BY average_progress DESC`,
  )

  const students: StudentProgress[] = []
  while (stmt.step()) {
    const row = stmt.getAsObject()
    students.push({
      user_id: row.user_id as string,
      first_name: row.first_name as string,
      last_name: row.last_name as string,
      email: row.email as string,
      enrollments_count: (row.enrollments_count as number) || 0,
      average_progress: Math.round((row.average_progress as number) || 0),
      quizzes_taken: 0,
      average_score: 0,
    })
  }
  stmt.free()

  return students
}

export async function getCourseAnalytics(courseId: string): Promise<CourseAnalytics | null> {
  const db = await getDb()

  // Get course info and enrollment stats
  const courseStmt = db.prepare(
    `SELECT c.id, c.title, COUNT(DISTINCT e.user_id) as total_students,
            AVG(e.progress) as average_progress
     FROM courses c
     LEFT JOIN enrollments e ON c.id = e.course_id
     WHERE c.id = ?
     GROUP BY c.id`,
  )
  courseStmt.bind([courseId])

  if (!courseStmt.step()) {
    courseStmt.free()
    return null
  }

  const courseRow = courseStmt.getAsObject()
  courseStmt.free()

  // Get assignment stats
  const assignStmt = db.prepare(
    `SELECT 
            COUNT(DISTINCT s.id) as total_submissions,
            SUM(CASE WHEN s.grade IS NOT NULL THEN 1 ELSE 0 END) as graded
     FROM assignments a
     LEFT JOIN submissions s ON a.id = s.assignment_id
     WHERE a.course_id = ?`,
  )
  assignStmt.bind([courseId])
  assignStmt.step()
  const assignRow = assignStmt.getAsObject()
  assignStmt.free()

  return {
    course_id: courseRow.id as string,
    title: courseRow.title as string,
    total_students: (courseRow.total_students as number) || 0,
    average_progress: Math.round((courseRow.average_progress as number) || 0),
    quiz_completion_rate: 0,
    assignments_submitted: (assignRow.total_submissions as number) || 0,
    assignments_pending: ((assignRow.total_submissions as number) || 0) - ((assignRow.graded as number) || 0),
  }
}

export async function getUserAnalytics(userId: string): Promise<UserAnalytics | null> {
  const db = await getDb()

  // Get enrollment stats
  const enrollStmt = db.prepare(
    `SELECT COUNT(*) as courses_enrolled, AVG(progress) as average_progress
     FROM enrollments
     WHERE user_id = ?`,
  )
  enrollStmt.bind([userId])
  enrollStmt.step()
  const enrollRow = enrollStmt.getAsObject()
  enrollStmt.free()

  // Get quiz stats
  const quizStmt = db.prepare(
    `SELECT COUNT(*) as quizzes_taken, AVG(score) as average_score
     FROM quiz_attempts
     WHERE user_id = ?`,
  )
  quizStmt.bind([userId])
  quizStmt.step()
  const quizRow = quizStmt.getAsObject()
  quizStmt.free()

  // Get submission stats
  const submitStmt = db.prepare(
    `SELECT COUNT(*) as submissions_count
     FROM submissions
     WHERE user_id = ?`,
  )
  submitStmt.bind([userId])
  submitStmt.step()
  const submitRow = submitStmt.getAsObject()
  submitStmt.free()

  return {
    user_id: userId,
    courses_enrolled: (enrollRow.courses_enrolled as number) || 0,
    average_progress: Math.round((enrollRow.average_progress as number) || 0),
    quizzes_taken: (quizRow.quizzes_taken as number) || 0,
    average_quiz_score: Math.round((quizRow.average_score as number) || 0),
    assignments_submitted: (submitRow.submissions_count as number) || 0,
    last_active: new Date().toISOString(),
  }
}
