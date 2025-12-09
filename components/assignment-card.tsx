import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FileText, Calendar } from "lucide-react"
import Link from "next/link"
import { formatDistanceToNow } from "date-fns"

interface AssignmentCardProps {
  id: string
  title: string
  description?: string
  dueDate?: string
  submissionsCount?: number
}

export function AssignmentCard({ id, title, description, dueDate, submissionsCount = 0 }: AssignmentCardProps) {
  return (
    <Card className="flex flex-col">
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              {title}
            </CardTitle>
          </div>
        </div>
        {description && <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{description}</p>}
      </CardHeader>

      <CardContent className="flex-1 space-y-3">
        {dueDate && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>Due {formatDistanceToNow(new Date(dueDate), { addSuffix: true })}</span>
          </div>
        )}

        <div className="text-sm">
          <span className="font-medium">{submissionsCount}</span>
          <span className="text-muted-foreground"> submissions</span>
        </div>

        <Link href={`/faculty/assignments/${id}`} className="block">
          <Button className="w-full bg-transparent" variant="outline">
            View Submissions
          </Button>
        </Link>
      </CardContent>
    </Card>
  )
}
