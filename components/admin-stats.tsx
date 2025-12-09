import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, BookOpen, TrendingUp, UserCheck, School } from "lucide-react"

interface AdminStatsProps {
  stats: {
    totalUsers: number
    totalStudents: number
    totalFaculty: number
    totalCourses: number
    totalEnrollments: number
  }
}

export function AdminStats({ stats }: AdminStatsProps) {
  const statCards = [
    {
      icon: Users,
      label: "Total Users",
      value: stats.totalUsers,
      color: "text-blue-500",
    },
    {
      icon: UserCheck,
      label: "Students",
      value: stats.totalStudents,
      color: "text-green-500",
    },
    {
      icon: School,
      label: "Faculty",
      value: stats.totalFaculty,
      color: "text-purple-500",
    },
    {
      icon: BookOpen,
      label: "Total Courses",
      value: stats.totalCourses,
      color: "text-orange-500",
    },
    {
      icon: TrendingUp,
      label: "Enrollments",
      value: stats.totalEnrollments,
      color: "text-red-500",
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
      {statCards.map((stat) => {
        const Icon = stat.icon
        return (
          <Card key={stat.label}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{stat.label}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-end gap-3">
                <Icon className={`h-8 w-8 ${stat.color} opacity-70`} />
                <div className="text-2xl font-bold">{stat.value}</div>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
