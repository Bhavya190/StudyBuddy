export interface User {
  id: string
  email: string
  password: string
  firstName: string
  lastName: string
  role: "student" | "faculty" | "admin"
}

export const USERS: User[] = [
  // Students
  {
    id: "s1",
    email: "alice@student.com",
    password: "Student@123",
    firstName: "Alice",
    lastName: "Johnson",
    role: "student",
  },
  {
    id: "s2",
    email: "bob@student.com",
    password: "Student@123",
    firstName: "Bob",
    lastName: "Smith",
    role: "student",
  },
  {
    id: "s3",
    email: "charlie@student.com",
    password: "Student@123",
    firstName: "Charlie",
    lastName: "Brown",
    role: "student",
  },
  {
    id: "s4",
    email: "diana@student.com",
    password: "Student@123",
    firstName: "Diana",
    lastName: "Wilson",
    role: "student",
  },
  {
    id: "s5",
    email: "evan@student.com",
    password: "Student@123",
    firstName: "Evan",
    lastName: "Davis",
    role: "student",
  },
  // Faculty
  {
    id: "f1",
    email: "prof.smith@faculty.com",
    password: "Faculty@123",
    firstName: "Professor",
    lastName: "Smith",
    role: "faculty",
  },
  {
    id: "f2",
    email: "prof.jones@faculty.com",
    password: "Faculty@123",
    firstName: "Professor",
    lastName: "Jones",
    role: "faculty",
  },
  {
    id: "f3",
    email: "prof.williams@faculty.com",
    password: "Faculty@123",
    firstName: "Professor",
    lastName: "Williams",
    role: "faculty",
  },
  {
    id: "f4",
    email: "prof.taylor@faculty.com",
    password: "Faculty@123",
    firstName: "Professor",
    lastName: "Taylor",
    role: "faculty",
  },
  {
    id: "f5",
    email: "prof.anderson@faculty.com",
    password: "Faculty@123",
    firstName: "Professor",
    lastName: "Anderson",
    role: "faculty",
  },
  // Admin
  {
    id: "admin1",
    email: "admin@studybuddy.com",
    password: "Admin@123",
    firstName: "Admin",
    lastName: "User",
    role: "admin",
  },
]

export function authenticateUser(email: string, password: string): User | null {
  const user = USERS.find((u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password)
  return user || null
}

export function findUserByEmail(email: string): User | null {
  return USERS.find((u) => u.email.toLowerCase() === email.toLowerCase()) || null
}

export function findUserById(id: string): User | null {
  return USERS.find((u) => u.id === id) || null
}
