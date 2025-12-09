import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { getEnrolledCourses } from "@/lib/courses"

export async function GET(request: NextRequest) {
  try {
    const sessionId = request.cookies.get("session_id")?.value

    if (!sessionId) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
    }

    const session = getSession(sessionId)

    if (!session) {
      return NextResponse.json({ error: "Session expired" }, { status: 401 })
    }

    const courses = await getEnrolledCourses(session.userId)
    return NextResponse.json(courses)
  } catch (error) {
    console.error("Error fetching courses:", error)
    return NextResponse.json({ error: "Failed to fetch courses" }, { status: 500 })
  }
}
