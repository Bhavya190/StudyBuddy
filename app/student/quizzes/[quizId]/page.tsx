"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { Sidebar } from "@/components/sidebar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, AlertCircle, CheckCircle2, XCircle } from "lucide-react"
import { Radio, RadioGroup } from "@/components/ui/radio"
import { Label } from "@/components/ui/label"

interface Question {
  id: string
  question: string
  question_type: string
  options?: string[]
  correct_answer: string
}

interface QuizData {
  id: string
  title: string
  description?: string
}

export default function QuizAttemptPage() {
  const router = useRouter()
  const params = useParams()
  const quizId = params.quizId as string

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [userData, setUserData] = useState<any>(null)
  const [quiz, setQuiz] = useState<QuizData | null>(null)
  const [questions, setQuestions] = useState<Question[]>([])
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [submitted, setSubmitted] = useState(false)
  const [score, setScore] = useState<number | null>(null)
  const [error, setError] = useState("")

  useEffect(() => {
    fetchQuizData()
  }, [quizId])

  const fetchQuizData = async () => {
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

      // Get quiz
      const quizResponse = await fetch(`/api/quizzes/${quizId}`)
      if (quizResponse.ok) {
        const quizData = await quizResponse.json()
        setQuiz(quizData)
      }

      // Get questions
      const questionsResponse = await fetch(`/api/quizzes/${quizId}/questions`)
      if (questionsResponse.ok) {
        const questionsData = await questionsResponse.json()
        setQuestions(questionsData)
      }
    } catch (err) {
      console.error("Error fetching quiz:", err)
      setError("Failed to load quiz")
    } finally {
      setLoading(false)
    }
  }

  const handleAnswerChange = (questionId: string, answer: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }))
  }

  const handleSubmit = async () => {
    try {
      setSubmitting(true)
      setError("")

      const response = await fetch(`/api/quizzes/${quizId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      })

      if (response.ok) {
        const result = await response.json()
        setScore(result.score)
        setSubmitted(true)
      } else {
        setError("Failed to submit quiz")
      }
    } catch (err) {
      console.error("Error submitting quiz:", err)
      setError("Failed to submit quiz")
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!userData || !quiz) {
    return null
  }

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar role="student" userName={`${userData.first_name} ${userData.last_name}`} />

      <main className="flex-1 flex flex-col">
        <header className="border-b border-border bg-card px-6 py-4">
          <h1 className="text-2xl font-bold">{quiz.title}</h1>
          {quiz.description && <p className="text-muted-foreground mt-1">{quiz.description}</p>}
        </header>

        <div className="flex-1 overflow-auto p-6">
          <div className="max-w-2xl mx-auto space-y-6">
            {error && (
              <div className="flex items-center gap-2 rounded-md bg-destructive/10 p-3 text-destructive">
                <AlertCircle className="h-4 w-4" />
                {error}
              </div>
            )}

            {submitted ? (
              <Card className="text-center py-12">
                <CardHeader>
                  <CardTitle className="flex items-center justify-center gap-2 mb-4">
                    {score! >= 70 ? (
                      <>
                        <CheckCircle2 className="h-8 w-8 text-green-500" />
                        Quiz Completed!
                      </>
                    ) : (
                      <>
                        <XCircle className="h-8 w-8 text-orange-500" />
                        Quiz Submitted
                      </>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-4xl font-bold text-primary">{score}%</div>
                  <p className="text-muted-foreground">
                    {score! >= 70 ? "Great job! You passed the quiz." : "Keep practicing and try again!"}
                  </p>
                  <Button onClick={() => router.back()}>Back to Course</Button>
                </CardContent>
              </Card>
            ) : (
              <>
                <div className="space-y-6">
                  {questions.map((question, idx) => (
                    <Card key={question.id}>
                      <CardHeader>
                        <CardTitle className="text-base">Question {idx + 1}</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <p className="font-medium">{question.question}</p>

                        {question.question_type === "multiple_choice" && question.options && (
                          <RadioGroup
                            value={answers[question.id] || ""}
                            onValueChange={(value) => handleAnswerChange(question.id, value)}
                          >
                            <div className="space-y-2">
                              {question.options.map((option, optIdx) => (
                                <div key={optIdx} className="flex items-center gap-2">
                                  <Radio value={option} id={`${question.id}-${optIdx}`} />
                                  <Label
                                    htmlFor={`${question.id}-${optIdx}`}
                                    className="font-normal cursor-pointer flex-1"
                                  >
                                    {option}
                                  </Label>
                                </div>
                              ))}
                            </div>
                          </RadioGroup>
                        )}

                        {question.question_type === "true_false" && (
                          <RadioGroup
                            value={answers[question.id] || ""}
                            onValueChange={(value) => handleAnswerChange(question.id, value)}
                          >
                            <div className="space-y-2">
                              {["True", "False"].map((option) => (
                                <div key={option} className="flex items-center gap-2">
                                  <Radio value={option} id={`${question.id}-${option}`} />
                                  <Label
                                    htmlFor={`${question.id}-${option}`}
                                    className="font-normal cursor-pointer flex-1"
                                  >
                                    {option}
                                  </Label>
                                </div>
                              ))}
                            </div>
                          </RadioGroup>
                        )}

                        {question.question_type === "short_answer" && (
                          <input
                            type="text"
                            value={answers[question.id] || ""}
                            onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                            placeholder="Enter your answer"
                            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                          />
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>

                <Button onClick={handleSubmit} disabled={submitting} className="w-full" size="lg">
                  {submitting ? "Submitting..." : "Submit Quiz"}
                </Button>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
