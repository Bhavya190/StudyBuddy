import { type NextRequest, NextResponse } from "next/server"
import { registerUser, createSession } from "@/lib/auth"

function validatePassword(password: string): boolean {
  if (password.length < 8) return false
  if (!/[A-Z]/.test(password)) return false
  if (!/[a-z]/.test(password)) return false
  if (!/\d/.test(password)) return false
  if (!/[!@#$%^&*]/.test(password)) return false
  return true
}

export async function POST(request: NextRequest) {
  try {
    console.log("[v0] Register endpoint called")

    let body: any
    try {
      body = await request.json()
    } catch (parseError) {
      console.error("[v0] Failed to parse request body:", parseError)
      return NextResponse.json({ error: "Invalid request format" }, { status: 400 })
    }

    const { email, password, firstName, lastName, role } = body

    console.log("[v0] Register data received - email:", email, "role:", role)

    if (!email || !password || !firstName || !lastName || !role) {
      console.error("[v0] Missing required fields")
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    if (!["student", "faculty"].includes(role)) {
      console.error("[v0] Invalid role:", role)
      return NextResponse.json({ error: "Invalid role selected" }, { status: 400 })
    }

    if (!validatePassword(password)) {
      console.error("[v0] Password does not meet requirements")
      return NextResponse.json({ error: "Password does not meet security requirements" }, { status: 400 })
    }

    try {
      console.log("[v0] Attempting to register user:", email)
      const user = await registerUser(email, password, firstName, lastName, role)
      console.log("[v0] User registered successfully:", user.id)

      const sessionId = createSession(user)
      console.log("[v0] Session created for user:", user.id)

      const response = NextResponse.json(
        {
          success: true,
          user: {
            id: user.id,
            email: user.email,
            first_name: user.first_name,
            last_name: user.last_name,
            role: user.role,
            created_at: user.created_at,
          },
        },
        { status: 200 },
      )
      response.cookies.set("session_id", sessionId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 24 * 60 * 60,
      })

      return response
    } catch (dbError: any) {
      const errorMessage = dbError?.message || String(dbError)
      console.error("[v0] Database error during registration:", errorMessage)

      if (errorMessage.includes("already exists") || errorMessage.includes("UNIQUE")) {
        return NextResponse.json({ error: "Email already registered" }, { status: 400 })
      }

      return NextResponse.json({ error: "Registration failed: " + errorMessage }, { status: 500 })
    }
  } catch (error: any) {
    const errorMessage = error?.message || String(error)
    console.error("[v0] Registration error:", errorMessage, error)
    return NextResponse.json(
      { error: "Registration failed. Please try again. Error: " + errorMessage },
      { status: 500 },
    )
  }
}
