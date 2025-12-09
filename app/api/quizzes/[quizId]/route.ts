import { type NextRequest, NextResponse } from "next/server"
import { getQuizById } from "@/lib/quiz"

export async function GET(request: NextRequest, { params }: { params: { quizId: string } }) {
  try {
    const quiz = await getQuizById(params.quizId)

    if (!quiz) {
      return NextResponse.json({ error: "Quiz not found" }, { status: 404 })
    }

    return NextResponse.json(quiz)
  } catch (error) {
    console.error("Error fetching quiz:", error)
    return NextResponse.json({ error: "Failed to fetch quiz" }, { status: 500 })
  }
}
