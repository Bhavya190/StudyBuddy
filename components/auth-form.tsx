"use client"

import type React from "react"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AlertCircle, Loader2, Check, X } from "lucide-react"
import { authenticateUser } from "@/lib/users"

interface AuthFormProps {
  mode: "login" | "register"
  onModeChange: (mode: "login" | "register") => void
}

function validatePassword(password: string): { valid: boolean; errors: string[] } {
  const errors: string[] = []

  if (password.length < 8) errors.push("At least 8 characters")
  if (!/[A-Z]/.test(password)) errors.push("One uppercase letter")
  if (!/[a-z]/.test(password)) errors.push("One lowercase letter")
  if (!/\d/.test(password)) errors.push("One number")
  if (!/[!@#$%^&*]/.test(password)) errors.push("One special character (!@#$%^&*)")

  return { valid: errors.length === 0, errors }
}

export function AuthForm({ mode, onModeChange }: AuthFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [showPasswordHints, setShowPasswordHints] = useState(false)
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    firstName: "",
    lastName: "",
    role: "student" as "student" | "faculty",
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleRoleChange = (role: "student" | "faculty") => {
    setFormData((prev) => ({ ...prev, role }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      if (mode === "login") {
        console.log("[v0] Login attempt:", formData.email)

        const user = authenticateUser(formData.email, formData.password)
        console.log("[v0] Authentication result:", user)

        if (!user) {
          setError("Invalid email or password")
          setLoading(false)
          return
        }

        localStorage.setItem("user", JSON.stringify(user))
        localStorage.setItem("userId", user.id)
        localStorage.setItem("userRole", user.role)

        // Redirect based on role
        const roleRoutes: Record<string, string> = {
          student: "/student/dashboard",
          faculty: "/faculty/dashboard",
          admin: "/admin/dashboard",
        }

        const redirectPath = roleRoutes[user.role] || "/"
        console.log("[v0] Redirecting to:", redirectPath)

        await new Promise((resolve) => setTimeout(resolve, 100))
        router.push(redirectPath)
      } else {
        setError("Registration is disabled. Please use a demo account.")
      }
    } catch (err) {
      console.error("[v0] Error in handleSubmit:", err)
      setError("An error occurred. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const passwordValidation = mode === "register" ? validatePassword(formData.password) : null

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="space-y-2">
        <CardTitle className="text-2xl">{mode === "login" ? "Welcome Back" : "Create Account"}</CardTitle>
        <CardDescription>
          {mode === "login"
            ? "Sign in to your StudyBuddy account"
            : "Demo accounts are pre-configured. Use login to proceed."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="flex items-center gap-2 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
              <AlertCircle className="h-4 w-4" />
              {error}
            </div>
          )}

          {mode === "register" && (
            <div className="rounded-md bg-blue-50 p-3 text-sm text-blue-800">
              Demo accounts are available. Switch to login to access them. Registration is disabled.
            </div>
          )}

          {mode === "register" && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name</Label>
                  <Input
                    id="firstName"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    required={mode === "register"}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input
                    id="lastName"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    required={mode === "register"}
                  />
                </div>
              </div>

              <div className="space-y-3">
                <Label>I am a:</Label>
                <RadioGroup value={formData.role} onValueChange={handleRoleChange}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="student" id="student" />
                    <Label htmlFor="student" className="font-normal cursor-pointer">
                      Student
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="faculty" id="faculty" />
                    <Label htmlFor="faculty" className="font-normal cursor-pointer">
                      Faculty
                    </Label>
                  </div>
                </RadioGroup>
              </div>
            </>
          )}

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              name="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              name="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              required
              onFocus={() => mode === "register" && setShowPasswordHints(true)}
              onBlur={() => mode === "register" && setShowPasswordHints(false)}
            />

            {mode === "register" && showPasswordHints && passwordValidation && (
              <div className="space-y-2 rounded-md bg-muted p-3 text-xs">
                <p className="font-semibold text-foreground">Password must contain:</p>
                <div className="space-y-1">
                  {[
                    { check: formData.password.length >= 8, text: "At least 8 characters" },
                    { check: /[A-Z]/.test(formData.password), text: "One uppercase letter" },
                    { check: /[a-z]/.test(formData.password), text: "One lowercase letter" },
                    { check: /\d/.test(formData.password), text: "One number" },
                    { check: /[!@#$%^&*]/.test(formData.password), text: "One special character (!@#$%^&*)" },
                  ].map((requirement) => (
                    <div key={requirement.text} className="flex items-center gap-2">
                      {requirement.check ? (
                        <Check className="h-3 w-3 text-green-600" />
                      ) : (
                        <X className="h-3 w-3 text-destructive" />
                      )}
                      <span className={requirement.check ? "text-green-600" : "text-foreground"}>
                        {requirement.text}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Button type="submit" className="w-full" disabled={loading || mode === "register"}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {mode === "login" ? "Sign In" : "Registration Disabled"}
          </Button>
        </form>

        <div className="mt-4 text-center text-sm">
          <span className="text-muted-foreground">
            {mode === "login" ? "Don't have an account? " : "Already have an account? "}
          </span>
          <button
            type="button"
            onClick={() => {
              onModeChange(mode === "login" ? "register" : "login")
              setError("")
              setShowPasswordHints(false)
            }}
            className="text-primary hover:underline"
          >
            {mode === "login" ? "Try login" : "Sign in"}
          </button>
        </div>

        {mode === "login" && (
          <div className="mt-4 border-t pt-4">
            <p className="mb-2 text-xs font-semibold text-muted-foreground">Demo Credentials:</p>
            <div className="space-y-1 text-xs">
              <p>Student: alice@student.com / Student@123</p>
              <p>Faculty: prof.smith@faculty.com / Faculty@123</p>
              <p>Admin: admin@studybuddy.com / Admin@123</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
