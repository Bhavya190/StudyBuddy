import { type NextRequest, NextResponse } from "next/server"
import { authenticateUser } from "@/lib/users"

export async function POST(request: NextRequest) {
  try {
    console.log("[v0] Login endpoint called")

    let body: any
    try {
      body = await request.json()
    } catch (parseError) {
      console.error("[v0] Failed to parse request body:", parseError)
      return NextResponse.json({ error: "Invalid request format" }, { status: 400 })
    }

    const { email, password } = body

    console.log("[v0] Login attempt for email:", email)

    if (!email || !password) {
      console.error("[v0] Missing email or password")
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 })
    }

    const user = authenticateUser(email, password)
    if (!user) {
      console.warn("[v0] Invalid credentials for:", email)
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 })
    }

    console.log("[v0] Login successful for:", email)

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
    })
  } catch (error) {
    console.error("[v0] Login error:", error)
    return NextResponse.json({ error: "Login failed" }, { status: 500 })
  }
}
