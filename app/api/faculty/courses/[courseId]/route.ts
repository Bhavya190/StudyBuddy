import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { getCourseById } from "@/lib/courses"

export async function GET(request: NextRequest, { params }: { params: { courseId: string } }) {
  try {
    const sessionId = request.cookies.get("session_id")?.value

    if (!sessionId) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
    }

    const session = getSession(sessionId)

    if (!session || session.user.role !== "faculty") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    const course = await getCourseById(params.courseId)

    if (!course || course.instructor_id !== session.userId) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 })
    }

    return NextResponse.json(course)
  } catch (error) {
    console.error("Error fetching course:", error)
    return NextResponse.json({ error: "Failed to fetch course" }, { status: 500 })
  }
}
