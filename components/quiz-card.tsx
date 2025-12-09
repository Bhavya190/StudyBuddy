import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { BookOpen, CheckCircle2, Clock } from "lucide-react"
import Link from "next/link"

interface QuizCardProps {
  id: string
  title: string
  description?: string
  questionCount?: number
  studentScore?: number
  isStudent?: boolean
}

export function QuizCard({
  id,
  title,
  description,
  questionCount = 0,
  studentScore,
  isStudent = false,
}: QuizCardProps) {
  const isCompleted = studentScore !== undefined && studentScore !== null

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <CardTitle className="flex items-center gap-2 line-clamp-2">
              <BookOpen className="h-5 w-5 text-primary flex-shrink-0" />
              {title}
            </CardTitle>
          </div>
        </div>
        {description && <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{description}</p>}
      </CardHeader>

      <CardContent className="flex-1 space-y-3">
        <div className="text-sm">
          <span className="text-muted-foreground">{questionCount} questions</span>
        </div>

        {isStudent && isCompleted && (
          <div className="flex items-center gap-2 rounded-md bg-green-50 p-2">
            <CheckCircle2 className="h-4 w-4 text-green-600" />
            <span className="text-sm font-medium text-green-700">Score: {studentScore}%</span>
          </div>
        )}

        {isStudent && !isCompleted && (
          <div className="flex items-center gap-2 rounded-md bg-blue-50 p-2">
            <Clock className="h-4 w-4 text-blue-600" />
            <span className="text-sm font-medium text-blue-700">Not attempted</span>
          </div>
        )}

        <Link href={`/student/quizzes/${id}`} className="block">
          <Button className="w-full bg-transparent" variant="outline">
            {isStudent && isCompleted ? "Retake" : "Take Quiz"}
          </Button>
        </Link>
      </CardContent>
    </Card>
  )
}
