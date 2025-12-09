"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Sidebar } from "@/components/sidebar"
import { CourseCard } from "@/components/course-card"
import { Input } from "@/components/ui/input"
import { Loader2, Search } from "lucide-react"

interface Course {
  id: string
  title: string
  description?: string
  category?: string
}

export default function StudentCoursesPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [userData, setUserData] = useState<any>(null)
  const [allCourses, setAllCourses] = useState<Course[]>([])
  const [enrolledIds, setEnrolledIds] = useState<Set<string>>(new Set())
  const [searchQuery, setSearchQuery] = useState("")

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

      // Get all courses
      const coursesResponse = await fetch("/api/courses")
      if (coursesResponse.ok) {
        const courses = await coursesResponse.json()
        setAllCourses(courses)
      }

      // Get enrolled courses
      const enrolledResponse = await fetch("/api/student/courses")
      if (enrolledResponse.ok) {
        const enrolled = await enrolledResponse.json()
        setEnrolledIds(new Set(enrolled.map((c: any) => c.id)))
      }
    } catch (err) {
      console.error("Error fetching data:", err)
    } finally {
      setLoading(false)
    }
  }

  const filteredCourses = allCourses.filter(
    (course) =>
      course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (course.description?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false),
  )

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
          <h1 className="text-2xl font-bold mb-4">Browse Courses</h1>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search courses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </header>

        <div className="flex-1 overflow-auto p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCourses.map((course) => (
              <CourseCard
                key={course.id}
                id={course.id}
                title={course.title}
                description={course.description}
                category={course.category}
                enrolled={enrolledIds.has(course.id)}
              />
            ))}
          </div>

          {filteredCourses.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No courses found</p>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
