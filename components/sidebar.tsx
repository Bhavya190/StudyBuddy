"use client"
import Link from "next/link"
import { useRouter, usePathname } from "next/navigation"
import { BookOpen, LogOut, LayoutDashboard, BarChart3, Users, Settings } from "lucide-react"
import { Button } from "@/components/ui/button"

interface SidebarProps {
  role: "student" | "faculty" | "admin"
  userName: string
}

export function Sidebar({ role, userName }: SidebarProps) {
  const router = useRouter()
  const pathname = usePathname()

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" })
    router.push("/")
  }

  const navItems = {
    student: [
      { icon: LayoutDashboard, label: "Dashboard", href: "/student/dashboard" },
      { icon: BookOpen, label: "My Courses", href: "/student/courses" },
      { icon: BarChart3, label: "Progress", href: "/student/progress" },
    ],
    faculty: [
      { icon: LayoutDashboard, label: "Dashboard", href: "/faculty/dashboard" },
      { icon: BookOpen, label: "My Courses", href: "/faculty/courses" },
      { icon: Users, label: "Students", href: "/faculty/students" },
    ],
    admin: [
      { icon: LayoutDashboard, label: "Dashboard", href: "/admin/dashboard" },
      { icon: Users, label: "Users", href: "/admin/users" },
      { icon: BookOpen, label: "Courses", href: "/admin/courses" },
      { icon: Settings, label: "Settings", href: "/admin/settings" },
    ],
  }

  return (
    <aside className="flex h-screen w-64 flex-col border-r border-border bg-card">
      <div className="border-b border-border p-6">
        <div className="flex items-center gap-2">
          <BookOpen className="h-6 w-6 text-primary" />
          <h1 className="text-xl font-bold">StudyBuddy</h1>
        </div>
      </div>

      <nav className="flex-1 space-y-2 p-4">
        {navItems[role].map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          return (
            <Link key={item.href} href={item.href}>
              <Button variant={isActive ? "default" : "ghost"} className="w-full justify-start gap-2">
                <Icon className="h-4 w-4" />
                {item.label}
              </Button>
            </Link>
          )
        })}
      </nav>

      <div className="border-t border-border p-4 space-y-2">
        <div className="px-2 py-2">
          <p className="text-xs text-muted-foreground">Logged in as</p>
          <p className="text-sm font-medium">{userName}</p>
        </div>
        <Button onClick={handleLogout} variant="outline" className="w-full justify-start gap-2 bg-transparent">
          <LogOut className="h-4 w-4" />
          Sign Out
        </Button>
      </div>
    </aside>
  )
}
