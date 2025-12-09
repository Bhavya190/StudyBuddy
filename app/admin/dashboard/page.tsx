"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Sidebar } from "@/components/sidebar"
import { AdminStats } from "@/components/admin-stats"
import { UserTable } from "@/components/user-table"
import { Loader2, AlertCircle } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface SystemStats {
  totalUsers: number
  totalStudents: number
  totalFaculty: number
  totalCourses: number
  totalEnrollments: number
}

interface User {
  id: string
  email: string
  first_name: string
  last_name: string
  role: string
  created_at: string
}

export default function AdminDashboard() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [userData, setUserData] = useState<any>(null)
  const [stats, setStats] = useState<SystemStats | null>(null)
  const [allUsers, setAllUsers] = useState<User[]>([])
  const [students, setStudents] = useState<User[]>([])
  const [faculty, setFaculty] = useState<User[]>([])

  useEffect(() => {
    const user = localStorage.getItem("user")
    if (!user) {
      router.push("/")
      return
    }

    const parsedUser = JSON.parse(user)

    if (parsedUser.role !== "admin") {
      router.push("/")
      return
    }

    setUserData(parsedUser)
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError("")

      // Get system stats
      const statsResponse = await fetch("/api/admin/stats")
      if (statsResponse.ok) {
        const statsData = await statsResponse.json()
        setStats(statsData)
      }

      // Get all users
      const usersResponse = await fetch("/api/admin/users")
      if (usersResponse.ok) {
        const usersData = await usersResponse.json()
        setAllUsers(usersData)

        // Filter by role
        setStudents(usersData.filter((u: User) => u.role === "student"))
        setFaculty(usersData.filter((u: User) => u.role === "faculty"))
      }
    } catch (err) {
      console.error("Error fetching dashboard:", err)
      setError("Failed to load dashboard data")
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteUser = async (userId: string) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}`, { method: "DELETE" })
      if (response.ok) {
        await fetchDashboardData()
      } else {
        setError("Failed to delete user")
      }
    } catch (err) {
      console.error("Error deleting user:", err)
      setError("Failed to delete user")
    }
  }

  const handleUpdateRole = async (userId: string, newRole: string) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: newRole }),
      })
      if (response.ok) {
        await fetchDashboardData()
      } else {
        setError("Failed to update user role")
      }
    } catch (err) {
      console.error("Error updating user:", err)
      setError("Failed to update user role")
    }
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

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar role="admin" userName={`${userData.first_name} ${userData.last_name}`} />

      <main className="flex-1 flex flex-col">
        <header className="border-b border-border bg-card px-6 py-4">
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground">System overview and user management</p>
        </header>

        <div className="flex-1 overflow-auto p-6 space-y-6">
          {error && (
            <div className="flex items-center gap-2 rounded-md bg-destructive/10 p-3 text-destructive">
              <AlertCircle className="h-4 w-4" />
              {error}
            </div>
          )}

          {stats && <AdminStats stats={stats} />}

          <Tabs defaultValue="all" className="w-full">
            <TabsList>
              <TabsTrigger value="all">All Users ({allUsers.length})</TabsTrigger>
              <TabsTrigger value="students">Students ({students.length})</TabsTrigger>
              <TabsTrigger value="faculty">Faculty ({faculty.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="all">
              <UserTable users={allUsers} onDelete={handleDeleteUser} onUpdateRole={handleUpdateRole} />
            </TabsContent>

            <TabsContent value="students">
              <UserTable users={students} onDelete={handleDeleteUser} onUpdateRole={handleUpdateRole} />
            </TabsContent>

            <TabsContent value="faculty">
              <UserTable users={faculty} onDelete={handleDeleteUser} onUpdateRole={handleUpdateRole} />
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  )
}
