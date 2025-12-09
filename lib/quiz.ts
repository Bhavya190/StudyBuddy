import { getDb, saveDb } from "./db"
import { randomBytes } from "crypto"

export interface Quiz {
  id: string
  course_id: string
  title: string
  description?: string
  created_at: string
}

export interface QuizQuestion {
  id: string
  quiz_id: string
  question: string
  question_type: "multiple_choice" | "short_answer" | "true_false"
  options?: string[]
  correct_answer: string
}

export interface QuizAttempt {
  id: string
  user_id: string
  quiz_id: string
  score: number
  attempted_at: string
}

export async function createQuiz(courseId: string, title: string, description?: string): Promise<string> {
  const db = await getDb()
  const quizId = randomBytes(16).toString("hex")

  const stmt = db.prepare("INSERT INTO quizzes (id, course_id, title, description) VALUES (?, ?, ?, ?)")
  stmt.bind([quizId, courseId, title, description || null])
  stmt.step()
  stmt.free()

  await saveDb()
  return quizId
}

export async function getCourseQuizzes(courseId: string): Promise<Quiz[]> {
  const db = await getDb()
  const stmt = db.prepare("SELECT * FROM quizzes WHERE course_id = ? ORDER BY created_at DESC")
  stmt.bind([courseId])

  const quizzes: Quiz[] = []
  while (stmt.step()) {
    const row = stmt.getAsObject()
    quizzes.push({
      id: row.id as string,
      course_id: row.course_id as string,
      title: row.title as string,
      description: row.description as string,
      created_at: row.created_at as string,
    })
  }
  stmt.free()

  return quizzes
}

export async function getQuizById(quizId: string): Promise<Quiz | null> {
  const db = await getDb()
  const stmt = db.prepare("SELECT * FROM quizzes WHERE id = ?")
  stmt.bind([quizId])

  let quiz: Quiz | null = null
  if (stmt.step()) {
    const row = stmt.getAsObject()
    quiz = {
      id: row.id as string,
      course_id: row.course_id as string,
      title: row.title as string,
      description: row.description as string,
      created_at: row.created_at as string,
    }
  }
  stmt.free()

  return quiz
}

export async function addQuizQuestion(
  quizId: string,
  question: string,
  questionType: "multiple_choice" | "short_answer" | "true_false",
  options: string[],
  correctAnswer: string,
): Promise<string> {
  const db = await getDb()
  const questionId = randomBytes(16).toString("hex")

  const stmt = db.prepare(
    "INSERT INTO quiz_questions (id, quiz_id, question, question_type, options, correct_answer) VALUES (?, ?, ?, ?, ?, ?)",
  )
  stmt.bind([questionId, quizId, question, questionType, JSON.stringify(options), correctAnswer])
  stmt.step()
  stmt.free()

  await saveDb()
  return questionId
}

export async function getQuizQuestions(quizId: string): Promise<QuizQuestion[]> {
  const db = await getDb()
  const stmt = db.prepare("SELECT * FROM quiz_questions WHERE quiz_id = ?")
  stmt.bind([quizId])

  const questions: QuizQuestion[] = []
  while (stmt.step()) {
    const row = stmt.getAsObject()
    questions.push({
      id: row.id as string,
      quiz_id: row.quiz_id as string,
      question: row.question as string,
      question_type: row.question_type as any,
      options: JSON.parse((row.options as string) || "[]"),
      correct_answer: row.correct_answer as string,
    })
  }
  stmt.free()

  return questions
}

export async function submitQuizAttempt(
  userId: string,
  quizId: string,
  answers: Record<string, string>,
): Promise<{ id: string; score: number }> {
  const db = await getDb()
  const questions = await getQuizQuestions(quizId)

  let score = 0
  for (const question of questions) {
    const userAnswer = answers[question.id]
    if (userAnswer === question.correct_answer) {
      score += 1
    }
  }

  const percentage = Math.round((score / questions.length) * 100)
  const attemptId = randomBytes(16).toString("hex")

  const stmt = db.prepare("INSERT INTO quiz_attempts (id, user_id, quiz_id, score) VALUES (?, ?, ?, ?)")
  stmt.bind([attemptId, userId, quizId, percentage])
  stmt.step()
  stmt.free()

  await saveDb()

  return { id: attemptId, score: percentage }
}

export async function getQuizAttempts(quizId: string): Promise<QuizAttempt[]> {
  const db = await getDb()
  const stmt = db.prepare("SELECT * FROM quiz_attempts WHERE quiz_id = ? ORDER BY attempted_at DESC")
  stmt.bind([quizId])

  const attempts: QuizAttempt[] = []
  while (stmt.step()) {
    const row = stmt.getAsObject()
    attempts.push({
      id: row.id as string,
      user_id: row.user_id as string,
      quiz_id: row.quiz_id as string,
      score: row.score as number,
      attempted_at: row.attempted_at as string,
    })
  }
  stmt.free()

  return attempts
}

export async function getStudentQuizScore(userId: string, quizId: string): Promise<number | null> {
  const db = await getDb()
  const stmt = db.prepare(
    "SELECT score FROM quiz_attempts WHERE user_id = ? AND quiz_id = ? ORDER BY attempted_at DESC LIMIT 1",
  )
  stmt.bind([userId, quizId])

  let score: number | null = null
  if (stmt.step()) {
    const row = stmt.getAsObject()
    score = row.score as number
  }
  stmt.free()

  return score
}
