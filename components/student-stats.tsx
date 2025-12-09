import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BookOpen, TrendingUp, Clock } from "lucide-react"

interface StudentStatsProps {
  enrolledCourses: number
  averageProgress: number
  hoursSpent: number
}

export function StudentStats({ enrolledCourses, averageProgress, hoursSpent }: StudentStatsProps) {
  const stats = [
    {
      icon: BookOpen,
      label: "Enrolled Courses",
      value: enrolledCourses.toString(),
      color: "text-blue-500",
    },
    {
      icon: TrendingUp,
      label: "Average Progress",
      value: `${Math.round(averageProgress)}%`,
      color: "text-green-500",
    },
    {
      icon: Clock,
      label: "Hours Spent",
      value: hoursSpent.toString(),
      color: "text-purple-500",
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {stats.map((stat) => {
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
