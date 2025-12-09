import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { submitQuizAttempt } from "@/lib/quiz"

export async function POST(request: NextRequest, { params }: { params: { quizId: string } }) {
  try {
    const sessionId = request.cookies.get("session_id")?.value

    if (!sessionId) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
    }

    const session = getSession(sessionId)

    if (!session) {
      return NextResponse.json({ error: "Session expired" }, { status: 401 })
    }

    const { answers } = await request.json()

    if (!answers) {
      return NextResponse.json({ error: "Missing answers" }, { status: 400 })
    }

    const result = await submitQuizAttempt(session.userId, params.quizId, answers)
    return NextResponse.json(result)
  } catch (error) {
    console.error("Error submitting quiz:", error)
    return NextResponse.json({ error: "Failed to submit quiz" }, { status: 500 })
  }
}
