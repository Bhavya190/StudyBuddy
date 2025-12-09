"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, FileText } from "lucide-react"

interface FacultyCourseHeaderProps {
  title: string
  totalStudents: number
  submissionsPending: number
  onCreateAssignment: () => void
}

export function FacultyCourseHeader({
  title,
  totalStudents,
  submissionsPending,
  onCreateAssignment,
}: FacultyCourseHeaderProps) {
  const stats = [
    { icon: Users, label: "Enrolled Students", value: totalStudents },
    { icon: FileText, label: "Pending Submissions", value: submissionsPending },
  ]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{title}</h1>
          <p className="text-muted-foreground mt-1">Manage course content and track student progress</p>
        </div>
        <Button onClick={onCreateAssignment} className="gap-2">
          <FileText className="h-4 w-4" />
          New Assignment
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.label}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{stat.label}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-end gap-3">
                  <Icon className="h-8 w-8 text-primary opacity-70" />
                  <div className="text-2xl font-bold">{stat.value}</div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
