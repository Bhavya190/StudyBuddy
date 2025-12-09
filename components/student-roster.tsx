import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

interface StudentRosterProps {
  students: Array<{
    user_id: string
    first_name: string
    last_name: string
    email: string
    progress: number
  }>
}

export function StudentRoster({ students }: StudentRosterProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Enrolled Students ({students.length})</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {students.map((student) => (
            <div key={student.user_id} className="flex items-center justify-between p-3 rounded-lg border">
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarFallback>
                    {student.first_name[0]}
                    {student.last_name[0]}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="font-medium">
                    {student.first_name} {student.last_name}
                  </p>
                  <p className="text-sm text-muted-foreground">{student.email}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-medium">{student.progress}%</p>
                <div className="h-1.5 w-24 rounded-full bg-muted mt-1">
                  <div className="h-full bg-primary rounded-full" style={{ width: `${student.progress}%` }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
