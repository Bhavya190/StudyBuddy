import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { createQuiz } from "@/lib/quiz"

export async function POST(request: NextRequest) {
  try {
    const sessionId = request.cookies.get("session_id")?.value

    if (!sessionId) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
    }

    const session = getSession(sessionId)

    if (!session || session.user.role !== "faculty") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    const { courseId, title, description } = await request.json()

    if (!courseId || !title) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const quizId = await createQuiz(courseId, title, description)
    return NextResponse.json({ id: quizId })
  } catch (error) {
    console.error("Error creating quiz:", error)
    return NextResponse.json({ error: "Failed to create quiz" }, { status: 500 })
  }
}
