import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { getFacultyCourses } from "@/lib/faculty"

export async function GET(request: NextRequest) {
  try {
    const sessionId = request.cookies.get("session_id")?.value

    if (!sessionId) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
    }

    const session = getSession(sessionId)

    if (!session || session.user.role !== "faculty") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    const courses = await getFacultyCourses(session.userId)
    return NextResponse.json(courses)
  } catch (error) {
    console.error("Error fetching faculty courses:", error)
    return NextResponse.json({ error: "Failed to fetch courses" }, { status: 500 })
  }
}
