"use client"

import { useState } from "react"
import { AuthForm } from "@/components/auth-form"

export default function Home() {
  const [mode, setMode] = useState<"login" | "register">("login")

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-primary/5 via-background to-secondary/5 px-4">
      <div className="mb-8 space-y-2 text-center">
        <h1 className="text-4xl font-bold">StudyBuddy</h1>
        <p className="text-muted-foreground">Your intelligent learning management system</p>
      </div>
      <AuthForm mode={mode} onModeChange={setMode} />
    </main>
  )
}
