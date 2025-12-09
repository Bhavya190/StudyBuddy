import { type NextRequest, NextResponse } from "next/server"
import { getCourses } from "@/lib/courses"

export async function GET(request: NextRequest) {
  try {
    const courses = await getCourses()
    return NextResponse.json(courses)
  } catch (error) {
    console.error("Error fetching courses:", error)
    return NextResponse.json({ error: "Failed to fetch courses" }, { status: 500 })
  }
}
