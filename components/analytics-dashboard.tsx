import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { Users, TrendingUp, BookOpen, CheckCircle2 } from "lucide-react"

interface AnalyticsDashboardProps {
  data: {
    courses_enrolled: number
    average_progress: number
    quizzes_taken: number
    average_quiz_score: number
    assignments_submitted: number
  }
}

export function AnalyticsDashboard({ data }: AnalyticsDashboardProps) {
  const stats = [
    {
      icon: BookOpen,
      label: "Courses Enrolled",
      value: data.courses_enrolled,
      color: "text-blue-500",
    },
    {
      icon: TrendingUp,
      label: "Average Progress",
      value: `${data.average_progress}%`,
      color: "text-green-500",
    },
    {
      icon: CheckCircle2,
      label: "Quizzes Taken",
      value: data.quizzes_taken,
      color: "text-purple-500",
    },
    {
      icon: Users,
      label: "Avg Quiz Score",
      value: `${data.average_quiz_score}%`,
      color: "text-orange-500",
    },
  ]

  const chartData = [
    { name: "Week 1", progress: 20 },
    { name: "Week 2", progress: 35 },
    { name: "Week 3", progress: 50 },
    { name: "Week 4", progress: 65 },
    { name: "Week 5", progress: data.average_progress },
  ]

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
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

      <Card>
        <CardHeader>
          <CardTitle>Learning Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="progress" stroke="hsl(var(--primary))" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}
