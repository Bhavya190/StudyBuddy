import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { BookOpen } from "lucide-react"

interface CourseCardProps {
  id: string
  title: string
  description?: string
  category?: string
  progress?: number
  enrolled?: boolean
}

export function CourseCard({ id, title, description, category, progress, enrolled = false }: CourseCardProps) {
  return (
    <Card className="flex flex-col overflow-hidden transition-all hover:shadow-md">
      <div className="h-32 bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
        <BookOpen className="h-12 w-12 text-primary/40" />
      </div>

      <CardHeader className="flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <CardTitle className="line-clamp-2">{title}</CardTitle>
            {category && <CardDescription className="mt-1">{category}</CardDescription>}
          </div>
        </div>
        {description && <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{description}</p>}
      </CardHeader>

      <CardContent className="space-y-3">
        {enrolled && progress !== undefined && (
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Progress</span>
              <span>{progress}%</span>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <div className="h-full bg-primary transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        <Link href={`/student/courses/${id}`} className="block">
          <Button className="w-full">{enrolled ? "Continue" : "View Course"}</Button>
        </Link>
      </CardContent>
    </Card>
  )
}
