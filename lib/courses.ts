import { getDb, saveDb } from "./db"

export interface Course {
  id: string
  title: string
  description?: string
  instructor_id: string
  category?: string
  thumbnail_url?: string
  created_at: string
}

export interface Enrollment {
  id: string
  user_id: string
  course_id: string
  enrolled_at: string
  progress: number
}

export async function getCourses(): Promise<Course[]> {
  const db = await getDb()
  const stmt = db.prepare("SELECT * FROM courses ORDER BY created_at DESC")

  const courses: Course[] = []
  while (stmt.step()) {
    const row = stmt.getAsObject()
    courses.push({
      id: row.id as string,
      title: row.title as string,
      description: row.description as string,
      instructor_id: row.instructor_id as string,
      category: row.category as string,
      thumbnail_url: row.thumbnail_url as string,
      created_at: row.created_at as string,
    })
  }
  stmt.free()

  return courses
}

export async function getCourseById(courseId: string): Promise<Course | null> {
  const db = await getDb()
  const stmt = db.prepare("SELECT * FROM courses WHERE id = ?")
  stmt.bind([courseId])

  let course: Course | null = null
  if (stmt.step()) {
    const row = stmt.getAsObject()
    course = {
      id: row.id as string,
      title: row.title as string,
      description: row.description as string,
      instructor_id: row.instructor_id as string,
      category: row.category as string,
      thumbnail_url: row.thumbnail_url as string,
      created_at: row.created_at as string,
    }
  }
  stmt.free()

  return course
}

export async function getStudentEnrollments(userId: string): Promise<Enrollment[]> {
  const db = await getDb()
  const stmt = db.prepare("SELECT * FROM enrollments WHERE user_id = ? ORDER BY enrolled_at DESC")
  stmt.bind([userId])

  const enrollments: Enrollment[] = []
  while (stmt.step()) {
    const row = stmt.getAsObject()
    enrollments.push({
      id: row.id as string,
      user_id: row.user_id as string,
      course_id: row.course_id as string,
      enrolled_at: row.enrolled_at as string,
      progress: row.progress as number,
    })
  }
  stmt.free()

  return enrollments
}

export async function enrollInCourse(userId: string, courseId: string): Promise<Enrollment> {
  const db = await getDb()
  const enrollmentId = Math.random().toString(36).substring(2, 15)

  const stmt = db.prepare("INSERT INTO enrollments (id, user_id, course_id, progress) VALUES (?, ?, ?, ?)")
  stmt.bind([enrollmentId, userId, courseId, 0])
  stmt.step()
  stmt.free()

  await saveDb()

  return {
    id: enrollmentId,
    user_id: userId,
    course_id: courseId,
    enrolled_at: new Date().toISOString(),
    progress: 0,
  }
}

export async function getEnrolledCourses(userId: string): Promise<Course[]> {
  const db = await getDb()
  const stmt = db.prepare(
    `SELECT DISTINCT c.* FROM courses c 
     INNER JOIN enrollments e ON c.id = e.course_id 
     WHERE e.user_id = ? 
     ORDER BY e.enrolled_at DESC`,
  )
  stmt.bind([userId])

  const courses: Course[] = []
  while (stmt.step()) {
    const row = stmt.getAsObject()
    courses.push({
      id: row.id as string,
      title: row.title as string,
      description: row.description as string,
      instructor_id: row.instructor_id as string,
      category: row.category as string,
      thumbnail_url: row.thumbnail_url as string,
      created_at: row.created_at as string,
    })
  }
  stmt.free()

  return courses
}
