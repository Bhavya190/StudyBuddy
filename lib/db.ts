// Simple in-memory JSON store with no file I/O - works reliably in Next.js runtime
interface DataStore {
  users: Record<string, any>
  courses: Record<string, any>
  enrollments: Record<string, any>
  assignments: Record<string, any>
  quizzes: Record<string, any>
  questions: Record<string, any>
  attempts: Record<string, any>
  notifications: Record<string, any>
  submissions: Record<string, any>
}

const dataStore: DataStore = {
  users: {},
  courses: {},
  enrollments: {},
  assignments: {},
  quizzes: {},
  questions: {},
  attempts: {},
  notifications: {},
  submissions: {},
}

function initializeSampleData() {
  if (Object.keys(dataStore.users).length === 0) {
    console.log("[v0] Initializing database with sample data")
  }
}

export async function getDb() {
  initializeSampleData()
  return dataStore
}

export async function insertRecord(table: string, id: string, data: any) {
  try {
    const store = dataStore as any
    if (!store[table]) {
      store[table] = {}
    }

    if (table === "users" && data.email) {
      for (const record of Object.values(store.users)) {
        if ((record as any).email === data.email) {
          const error = new Error("Email already exists")
          ;(error as any).message = "UNIQUE constraint failed: users.email"
          throw error
        }
      }
    }

    store[table][id] = {
      id,
      ...data,
      created_at: new Date().toISOString(),
    }

    console.log(`[v0] Inserted record in ${table}:`, id)
    return true
  } catch (error) {
    console.error("[v0] Insert error:", error)
    throw error
  }
}

export async function getRecord(table: string, id: string) {
  try {
    const store = dataStore as any
    const result = store[table]?.[id]
    console.log(`[v0] Retrieved record from ${table}:`, id, result ? "found" : "not found")
    return result || null
  } catch (error) {
    console.error("[v0] Get record error:", error)
    throw error
  }
}

export async function getRecordByField(table: string, fieldName: string, fieldValue: any) {
  try {
    const store = dataStore as any
    const tableData = store[table] || {}

    for (const record of Object.values(tableData)) {
      let recordValue = (record as any)[fieldName]
      let compareValue = fieldValue

      if (fieldName === "email") {
        recordValue = recordValue?.toLowerCase?.()
        compareValue = compareValue?.toLowerCase?.()
      }

      if (recordValue === compareValue) {
        console.log(`[v0] Found record in ${table} where ${fieldName}=${fieldValue}`)
        return record as any
      }
    }

    console.log(`[v0] No record found in ${table} where ${fieldName}=${fieldValue}`)
    return null
  } catch (error) {
    console.error("[v0] Get record by field error:", error)
    throw error
  }
}

export async function getAllRecords(table: string) {
  try {
    const store = dataStore as any
    const tableData = store[table] || {}
    const results = Object.values(tableData)
    console.log(`[v0] Retrieved ${results.length} records from ${table}`)
    return results as any[]
  } catch (error) {
    console.error("[v0] Get all records error:", error)
    throw error
  }
}

export async function updateRecord(table: string, id: string, updates: any) {
  try {
    const store = dataStore as any
    if (!store[table]?.[id]) {
      throw new Error(`Record not found: ${table}:${id}`)
    }
    store[table][id] = {
      ...store[table][id],
      ...updates,
      updated_at: new Date().toISOString(),
    }
    console.log(`[v0] Updated record in ${table}:`, id)
    return true
  } catch (error) {
    console.error("[v0] Update error:", error)
    throw error
  }
}

export async function deleteRecord(table: string, id: string) {
  try {
    const store = dataStore as any
    if (store[table]?.[id]) {
      delete store[table][id]
      console.log(`[v0] Deleted record from ${table}:`, id)
    }
    return true
  } catch (error) {
    console.error("[v0] Delete error:", error)
    throw error
  }
}

export async function getRecordsByIds(table: string, ids: string[]) {
  try {
    const store = dataStore as any
    const results = ids.map((id) => store[table]?.[id]).filter((record) => record !== undefined)
    console.log(`[v0] Retrieved ${results.length} records from ${table}`)
    return results as any[]
  } catch (error) {
    console.error("[v0] Get records by IDs error:", error)
    throw error
  }
}

export async function saveDb() {
  console.log("[v0] Database in-memory, no persistence needed")
  return true
}
