"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Sidebar } from "@/components/sidebar"
import { AnalyticsDashboard } from "@/components/analytics-dashboard"
import { Loader2 } from "lucide-react"

interface UserAnalytics {
  courses_enrolled: number
  average_progress: number
  quizzes_taken: number
  average_quiz_score: number
  assignments_submitted: number
}

export default function ProgressPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [userData, setUserData] = useState<any>(null)
  const [analytics, setAnalytics] = useState<UserAnalytics | null>(null)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)

      // Get current user
      const userResponse = await fetch("/api/auth/me")
      if (!userResponse.ok) {
        router.push("/")
        return
      }
      const user = await userResponse.json()
      setUserData(user)

      // Get analytics
      const analyticsResponse = await fetch("/api/student/analytics")
      if (analyticsResponse.ok) {
        const data = await analyticsResponse.json()
        setAnalytics(data)
      }
    } catch (err) {
      console.error("Error fetching data:", err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar role="student" userName={`${userData?.first_name} ${userData?.last_name}`} />

      <main className="flex-1 flex flex-col">
        <header className="border-b border-border bg-card px-6 py-4">
          <h1 className="text-2xl font-bold">Learning Progress</h1>
          <p className="text-muted-foreground">Track your academic performance and learning metrics</p>
        </header>

        <div className="flex-1 overflow-auto p-6">{analytics && <AnalyticsDashboard data={analytics} />}</div>
      </main>
    </div>
  )
}
