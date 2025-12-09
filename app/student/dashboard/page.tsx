"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Sidebar } from "@/components/sidebar"
import { StudentStats } from "@/components/student-stats"
import { CourseCard } from "@/components/course-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { AlertCircle, Loader2, Bell, BookOpen } from "lucide-react"
import Link from "next/link"

interface Course {
  id: string
  title: string
  description?: string
  category?: string
  progress?: number
}

interface Notification {
  id: string
  title: string
  message?: string
  type: string
  read: boolean
}

export default function StudentDashboard() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [userData, setUserData] = useState<any>(null)
  const [enrolledCourses, setEnrolledCourses] = useState<Course[]>([])
  const [notifications, setNotifications] = useState<Notification[]>([])

  useEffect(() => {
    const user = localStorage.getItem("user")
    if (!user) {
      router.push("/")
      return
    }

    const parsedUser = JSON.parse(user)
    setUserData(parsedUser)

    setEnrolledCourses([
      {
        id: "1",
        title: "Introduction to React",
        description: "Learn React fundamentals",
        category: "Web Development",
        progress: 65,
      },
      {
        id: "2",
        title: "Advanced TypeScript",
        description: "Master TypeScript advanced concepts",
        category: "Programming",
        progress: 45,
      },
      {
        id: "3",
        title: "Node.js Backend Development",
        description: "Build scalable backend applications",
        category: "Backend",
        progress: 30,
      },
    ])

    setNotifications([
      {
        id: "1",
        title: "Assignment Due",
        message: "React assignment due in 2 days",
        type: "assignment",
        read: false,
      },
      {
        id: "2",
        title: "Grade Posted",
        message: "You scored 92% on TypeScript quiz",
        type: "grade",
        read: true,
      },
    ])

    setLoading(false)
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem("user")
    router.push("/")
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!userData) {
    return null
  }

  const averageProgress =
    enrolledCourses.length > 0
      ? enrolledCourses.reduce((sum, c) => sum + (c.progress || 0), 0) / enrolledCourses.length
      : 0

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar role="student" userName={`${userData.firstName} ${userData.lastName}`} onLogout={handleLogout} />

      <main className="flex-1 flex flex-col">
        <header className="border-b border-border bg-card px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Welcome back, {userData.firstName}!</h1>
            <p className="text-muted-foreground">Here's your learning progress</p>
          </div>
          <Link href="/student/notifications">
            <Button variant="outline" size="icon">
              <Bell className="h-5 w-5" />
            </Button>
          </Link>
        </header>

        <div className="flex-1 overflow-auto p-6 space-y-6">
          {error && (
            <div className="flex items-center gap-2 rounded-md bg-destructive/10 p-3 text-destructive">
              <AlertCircle className="h-4 w-4" />
              {error}
            </div>
          )}

          <StudentStats enrolledCourses={enrolledCourses.length} averageProgress={averageProgress} hoursSpent={0} />

          {notifications.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  Recent Notifications
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {notifications.map((notif) => (
                    <div
                      key={notif.id}
                      className={`p-3 rounded-md border ${notif.read ? "bg-muted" : "bg-primary/5 border-primary/20"}`}
                    >
                      <h3 className="font-medium">{notif.title}</h3>
                      {notif.message && <p className="text-sm text-muted-foreground mt-1">{notif.message}</p>}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Your Courses</h2>
              <Link href="/student/courses">
                <Button variant="outline">Browse More</Button>
              </Link>
            </div>

            {enrolledCourses.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {enrolledCourses.map((course) => (
                  <CourseCard
                    key={course.id}
                    id={course.id}
                    title={course.title}
                    description={course.description}
                    category={course.category}
                    progress={course.progress}
                    enrolled={true}
                  />
                ))}
              </div>
            ) : (
              <Card className="text-center py-12">
                <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                <h3 className="font-medium mb-2">No courses yet</h3>
                <p className="text-muted-foreground mb-4">Start your learning journey</p>
                <Link href="/student/courses">
                  <Button>Explore Courses</Button>
                </Link>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
