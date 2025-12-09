"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Sidebar } from "@/components/sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Loader2, BookOpen, Users, FileText } from "lucide-react"
import Link from "next/link"

interface Course {
  id: string
  title: string
  description?: string
  category?: string
}

export default function FacultyDashboard() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [userData, setUserData] = useState<any>(null)
  const [courses, setCourses] = useState<Course[]>([])

  useEffect(() => {
    const user = localStorage.getItem("user")
    if (!user) {
      router.push("/")
      return
    }

    const parsedUser = JSON.parse(user)

    if (parsedUser.role !== "faculty") {
      router.push("/")
      return
    }

    setUserData(parsedUser)
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)

      // Get faculty courses
      const coursesResponse = await fetch("/api/faculty/courses")
      if (coursesResponse.ok) {
        const data = await coursesResponse.json()
        setCourses(data)
      }
    } catch (err) {
      console.error("Error fetching dashboard:", err)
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
      <Sidebar role="faculty" userName={`${userData?.first_name} ${userData?.last_name}`} />

      <main className="flex-1 flex flex-col">
        <header className="border-b border-border bg-card px-6 py-4">
          <h1 className="text-2xl font-bold">Faculty Dashboard</h1>
          <p className="text-muted-foreground">Manage your courses and student progress</p>
        </header>

        <div className="flex-1 overflow-auto p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Courses</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-end gap-3">
                  <BookOpen className="h-8 w-8 text-primary opacity-70" />
                  <div className="text-2xl font-bold">{courses.length}</div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Students</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-end gap-3">
                  <Users className="h-8 w-8 text-secondary opacity-70" />
                  <div className="text-2xl font-bold">0</div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Pending Grades</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-end gap-3">
                  <FileText className="h-8 w-8 text-accent opacity-70" />
                  <div className="text-2xl font-bold">0</div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Your Courses</h2>
              <Link href="/faculty/courses/create">
                <Button className="gap-2">
                  <BookOpen className="h-4 w-4" />
                  Create Course
                </Button>
              </Link>
            </div>

            {courses.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {courses.map((course) => (
                  <Link key={course.id} href={`/faculty/courses/${course.id}`}>
                    <Card className="h-full hover:shadow-md transition-shadow cursor-pointer">
                      <CardHeader>
                        <CardTitle className="line-clamp-2">{course.title}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        {course.description && (
                          <p className="text-sm text-muted-foreground line-clamp-2">{course.description}</p>
                        )}
                        {course.category && <p className="text-xs text-primary font-medium mt-2">{course.category}</p>}
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            ) : (
              <Card className="text-center py-12">
                <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                <h3 className="font-medium mb-2">No courses yet</h3>
                <p className="text-muted-foreground mb-4">Create your first course to get started</p>
                <Link href="/faculty/courses/create">
                  <Button>Create Course</Button>
                </Link>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
