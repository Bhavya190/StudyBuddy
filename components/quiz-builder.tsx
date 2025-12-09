"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AlertCircle, Plus, Trash2 } from "lucide-react"

interface Question {
  question: string
  type: "multiple_choice" | "short_answer" | "true_false"
  options: string[]
  correctAnswer: string
}

interface QuizBuilderProps {
  onSubmit: (quizData: { title: string; description: string; questions: Question[] }) => Promise<void>
  loading?: boolean
}

export function QuizBuilder({ onSubmit, loading = false }: QuizBuilderProps) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [questions, setQuestions] = useState<Question[]>([])
  const [error, setError] = useState("")

  const addQuestion = () => {
    setQuestions([
      ...questions,
      {
        question: "",
        type: "multiple_choice",
        options: ["", ""],
        correctAnswer: "",
      },
    ])
  }

  const updateQuestion = (index: number, field: string, value: any) => {
    const updated = [...questions]
    ;(updated[index] as any)[field] = value
    setQuestions(updated)
  }

  const removeQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!title.trim()) {
      setError("Quiz title is required")
      return
    }

    if (questions.length === 0) {
      setError("Add at least one question")
      return
    }

    try {
      await onSubmit({ title, description, questions })
      setTitle("")
      setDescription("")
      setQuestions([])
    } catch (err) {
      setError("Failed to create quiz")
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create New Quiz</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="flex items-center gap-2 rounded-md bg-destructive/10 p-3 text-destructive">
              <AlertCircle className="h-4 w-4" />
              {error}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="title">Quiz Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Chapter 1 Assessment"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description (Optional)</Label>
            <Input
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add quiz description"
            />
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Questions ({questions.length})</h3>
              <Button type="button" variant="outline" size="sm" onClick={addQuestion} className="gap-2 bg-transparent">
                <Plus className="h-4 w-4" />
                Add Question
              </Button>
            </div>

            {questions.map((q, idx) => (
              <Card key={idx} className="p-4 bg-muted/50">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <Label className="text-sm font-medium">Question {idx + 1}</Label>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeQuestion(idx)}
                      className="text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  <Input
                    value={q.question}
                    onChange={(e) => updateQuestion(idx, "question", e.target.value)}
                    placeholder="Enter question"
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label className="text-xs text-muted-foreground">Type</Label>
                      <select
                        value={q.type}
                        onChange={(e) => updateQuestion(idx, "type", e.target.value)}
                        className="w-full rounded-md border border-input bg-background px-2 py-1 text-sm"
                      >
                        <option value="multiple_choice">Multiple Choice</option>
                        <option value="true_false">True/False</option>
                        <option value="short_answer">Short Answer</option>
                      </select>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Correct Answer</Label>
                      <Input
                        value={q.correctAnswer}
                        onChange={(e) => updateQuestion(idx, "correctAnswer", e.target.value)}
                        placeholder="Correct answer"
                        className="h-8"
                      />
                    </div>
                  </div>

                  {q.type === "multiple_choice" && (
                    <div className="space-y-2">
                      <Label className="text-xs text-muted-foreground">Options</Label>
                      {q.options.map((opt, optIdx) => (
                        <Input
                          key={optIdx}
                          value={opt}
                          onChange={(e) => {
                            const updated = [...q.options]
                            updated[optIdx] = e.target.value
                            updateQuestion(idx, "options", updated)
                          }}
                          placeholder={`Option ${optIdx + 1}`}
                          className="text-sm"
                        />
                      ))}
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Creating..." : "Create Quiz"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
