import { randomBytes, scryptSync } from "crypto"
import { insertRecord, getRecord } from "./db"

export interface User {
  id: string
  email: string
  first_name: string
  last_name: string
  role: "student" | "faculty" | "admin"
  avatar_url?: string
  created_at: string
}

export interface Session {
  userId: string
  user: User
  expiresAt: number
}

const SESSION_DURATION = 24 * 60 * 60 * 1000
const sessions = new Map<string, Session>()

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex")
  const hash = scryptSync(password, salt, 64).toString("hex")
  return `${salt}:${hash}`
}

function verifyPassword(password: string, hash: string): boolean {
  try {
    const [salt, storedHash] = hash.split(":")
    const computedHash = scryptSync(password, salt, 64).toString("hex")
    return computedHash === storedHash
  } catch (error) {
    console.error("[v0] Password verification error:", error)
    return false
  }
}

export async function registerUser(
  email: string,
  password: string,
  firstName: string,
  lastName: string,
  role: "student" | "faculty" = "student",
): Promise<User> {
  const userId = randomBytes(16).toString("hex")
  const passwordHash = hashPassword(password)

  console.log("[v0] Registering user:", email, "role:", role)

  await insertRecord("users", userId, {
    email: email.toLowerCase(),
    password_hash: passwordHash,
    first_name: firstName,
    last_name: lastName,
    role,
    avatar_url: null,
  })

  return {
    id: userId,
    email,
    first_name: firstName,
    last_name: lastName,
    role,
    created_at: new Date().toISOString(),
  }
}

export async function loginUser(email: string, password: string): Promise<User | null> {
  console.log("[v0] Attempting login:", email)

  const row = await getRecord("users", email.toLowerCase())

  if (!row) {
    console.log("[v0] User not found:", email)
    return null
  }

  if (!verifyPassword(password, row.password_hash as string)) {
    console.log("[v0] Invalid password for:", email)
    return null
  }

  console.log("[v0] Login successful:", email)

  return {
    id: row.id as string,
    email: row.email as string,
    first_name: row.first_name as string,
    last_name: row.last_name as string,
    role: row.role as "student" | "faculty" | "admin",
    avatar_url: row.avatar_url as string,
    created_at: row.created_at as string,
  }
}

export async function getUserById(userId: string): Promise<User | null> {
  const row = await getRecord("users", userId)

  if (!row) return null

  return {
    id: row.id as string,
    email: row.email as string,
    first_name: row.first_name as string,
    last_name: row.last_name as string,
    role: row.role as "student" | "faculty" | "admin",
    avatar_url: row.avatar_url as string,
    created_at: row.created_at as string,
  }
}

export function createSession(user: User): string {
  const sessionId = randomBytes(32).toString("hex")
  const expiresAt = Date.now() + SESSION_DURATION

  sessions.set(sessionId, {
    userId: user.id,
    user,
    expiresAt,
  })

  console.log("[v0] Session created:", sessionId)
  return sessionId
}

export function getSession(sessionId: string): Session | null {
  const session = sessions.get(sessionId)
  if (session && session.expiresAt > Date.now()) {
    return session
  }
  sessions.delete(sessionId)
  return null
}

export function deleteSession(sessionId: string): void {
  sessions.delete(sessionId)
}
