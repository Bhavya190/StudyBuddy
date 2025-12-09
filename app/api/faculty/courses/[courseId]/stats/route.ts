import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { getCourseStats } from "@/lib/faculty"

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

    const stats = await getCourseStats(params.courseId)
    return NextResponse.json(stats)
  } catch (error) {
    console.error("Error fetching stats:", error)
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 })
  }
}
