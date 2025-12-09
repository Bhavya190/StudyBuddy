"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { Sidebar } from "@/components/sidebar"
import { FacultyCourseHeader } from "@/components/faculty-course-header"
import { AssignmentCard } from "@/components/assignment-card"
import { StudentRoster } from "@/components/student-roster"
import { Loader2, AlertCircle } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function FacultyCourseDetail() {
  const router = useRouter()
  const params = useParams()
  const courseId = params.courseId as string

  const [loading, setLoading] = useState(true)
  const [userData, setUserData] = useState<any>(null)
  const [course, setCourse] = useState<any>(null)
  const [students, setStudents] = useState<any[]>([])
  const [assignments, setAssignments] = useState<any[]>([])
  const [stats, setStats] = useState<any>(null)
  const [error, setError] = useState("")

  useEffect(() => {
    fetchCourseData()
  }, [courseId])

  const fetchCourseData = async () => {
    try {
      setLoading(true)
      setError("")

      // Get current user
      const userResponse = await fetch("/api/auth/me")
      if (!userResponse.ok) {
        router.push("/")
        return
      }
      const user = await userResponse.json()
      setUserData(user)

      // Get course details
      const courseResponse = await fetch(`/api/faculty/courses/${courseId}`)
      if (courseResponse.ok) {
        const courseData = await courseResponse.json()
        setCourse(courseData)
      }

      // Get enrolled students
      const studentsResponse = await fetch(`/api/faculty/courses/${courseId}/students`)
      if (studentsResponse.ok) {
        const studentsData = await studentsResponse.json()
        setStudents(studentsData)
      }

      // Get assignments
      const assignmentsResponse = await fetch(`/api/faculty/courses/${courseId}/assignments`)
      if (assignmentsResponse.ok) {
        const assignmentsData = await assignmentsResponse.json()
        setAssignments(assignmentsData)
      }

      // Get course stats
      const statsResponse = await fetch(`/api/faculty/courses/${courseId}/stats`)
      if (statsResponse.ok) {
        const statsData = await statsResponse.json()
        setStats(statsData)
      }
    } catch (err) {
      console.error("Error fetching course data:", err)
      setError("Failed to load course data")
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

  if (!course || !userData) {
    return null
  }

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar role="faculty" userName={`${userData.first_name} ${userData.last_name}`} />

      <main className="flex-1 flex flex-col">
        <header className="border-b border-border bg-card px-6 py-4">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold">{course.title}</h1>
            {course.description && <p className="text-muted-foreground">{course.description}</p>}
          </div>
        </header>

        <div className="flex-1 overflow-auto p-6 space-y-6">
          {error && (
            <div className="flex items-center gap-2 rounded-md bg-destructive/10 p-3 text-destructive">
              <AlertCircle className="h-4 w-4" />
              {error}
            </div>
          )}

          <FacultyCourseHeader
            title={course.title}
            totalStudents={stats?.totalStudents || 0}
            submissionsPending={stats?.submissionsPending || 0}
            onCreateAssignment={() => {}}
          />

          <Tabs defaultValue="assignments" className="w-full">
            <TabsList>
              <TabsTrigger value="assignments">Assignments ({assignments.length})</TabsTrigger>
              <TabsTrigger value="students">Students ({students.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="assignments" className="space-y-4">
              {assignments.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {assignments.map((assignment) => (
                    <AssignmentCard
                      key={assignment.id}
                      id={assignment.id}
                      title={assignment.title}
                      description={assignment.description}
                      dueDate={assignment.due_date}
                      submissionsCount={0}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 border rounded-lg">
                  <p className="text-muted-foreground">No assignments yet</p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="students">
              {students.length > 0 ? (
                <StudentRoster students={students} />
              ) : (
                <div className="text-center py-12 border rounded-lg">
                  <p className="text-muted-foreground">No enrolled students yet</p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  )
}
