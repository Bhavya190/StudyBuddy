import { type NextRequest, NextResponse } from "next/server"
import { getQuizQuestions } from "@/lib/quiz"

export async function GET(request: NextRequest, { params }: { params: { quizId: string } }) {
  try {
    const questions = await getQuizQuestions(params.quizId)
    return NextResponse.json(questions)
  } catch (error) {
    console.error("Error fetching questions:", error)
    return NextResponse.json({ error: "Failed to fetch questions" }, { status: 500 })
  }
}
