module.exports = [
"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/crypto [external] (crypto, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("crypto", () => require("crypto"));

module.exports = mod;
}),
"[project]/lib/db.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

// Simple in-memory JSON store with no file I/O - works reliably in Next.js runtime
__turbopack_context__.s([
    "deleteRecord",
    ()=>deleteRecord,
    "getAllRecords",
    ()=>getAllRecords,
    "getDb",
    ()=>getDb,
    "getRecord",
    ()=>getRecord,
    "getRecordByField",
    ()=>getRecordByField,
    "getRecordsByIds",
    ()=>getRecordsByIds,
    "insertRecord",
    ()=>insertRecord,
    "saveDb",
    ()=>saveDb,
    "updateRecord",
    ()=>updateRecord
]);
const dataStore = {
    users: {},
    courses: {},
    enrollments: {},
    assignments: {},
    quizzes: {},
    questions: {},
    attempts: {},
    notifications: {},
    submissions: {}
};
function initializeSampleData() {
    if (Object.keys(dataStore.users).length === 0) {
        console.log("[v0] Initializing database with sample data");
    }
}
async function getDb() {
    initializeSampleData();
    return dataStore;
}
async function insertRecord(table, id, data) {
    try {
        const store = dataStore;
        if (!store[table]) {
            store[table] = {};
        }
        if (table === "users" && data.email) {
            for (const record of Object.values(store.users)){
                if (record.email === data.email) {
                    const error = new Error("Email already exists");
                    error.message = "UNIQUE constraint failed: users.email";
                    throw error;
                }
            }
        }
        store[table][id] = {
            id,
            ...data,
            created_at: new Date().toISOString()
        };
        console.log(`[v0] Inserted record in ${table}:`, id);
        return true;
    } catch (error) {
        console.error("[v0] Insert error:", error);
        throw error;
    }
}
async function getRecord(table, id) {
    try {
        const store = dataStore;
        const result = store[table]?.[id];
        console.log(`[v0] Retrieved record from ${table}:`, id, result ? "found" : "not found");
        return result || null;
    } catch (error) {
        console.error("[v0] Get record error:", error);
        throw error;
    }
}
async function getRecordByField(table, fieldName, fieldValue) {
    try {
        const store = dataStore;
        const tableData = store[table] || {};
        for (const record of Object.values(tableData)){
            let recordValue = record[fieldName];
            let compareValue = fieldValue;
            if (fieldName === "email") {
                recordValue = recordValue?.toLowerCase?.();
                compareValue = compareValue?.toLowerCase?.();
            }
            if (recordValue === compareValue) {
                console.log(`[v0] Found record in ${table} where ${fieldName}=${fieldValue}`);
                return record;
            }
        }
        console.log(`[v0] No record found in ${table} where ${fieldName}=${fieldValue}`);
        return null;
    } catch (error) {
        console.error("[v0] Get record by field error:", error);
        throw error;
    }
}
async function getAllRecords(table) {
    try {
        const store = dataStore;
        const tableData = store[table] || {};
        const results = Object.values(tableData);
        console.log(`[v0] Retrieved ${results.length} records from ${table}`);
        return results;
    } catch (error) {
        console.error("[v0] Get all records error:", error);
        throw error;
    }
}
async function updateRecord(table, id, updates) {
    try {
        const store = dataStore;
        if (!store[table]?.[id]) {
            throw new Error(`Record not found: ${table}:${id}`);
        }
        store[table][id] = {
            ...store[table][id],
            ...updates,
            updated_at: new Date().toISOString()
        };
        console.log(`[v0] Updated record in ${table}:`, id);
        return true;
    } catch (error) {
        console.error("[v0] Update error:", error);
        throw error;
    }
}
async function deleteRecord(table, id) {
    try {
        const store = dataStore;
        if (store[table]?.[id]) {
            delete store[table][id];
            console.log(`[v0] Deleted record from ${table}:`, id);
        }
        return true;
    } catch (error) {
        console.error("[v0] Delete error:", error);
        throw error;
    }
}
async function getRecordsByIds(table, ids) {
    try {
        const store = dataStore;
        const results = ids.map((id)=>store[table]?.[id]).filter((record)=>record !== undefined);
        console.log(`[v0] Retrieved ${results.length} records from ${table}`);
        return results;
    } catch (error) {
        console.error("[v0] Get records by IDs error:", error);
        throw error;
    }
}
async function saveDb() {
    console.log("[v0] Database in-memory, no persistence needed");
    return true;
}
}),
"[project]/lib/auth.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "createSession",
    ()=>createSession,
    "deleteSession",
    ()=>deleteSession,
    "getSession",
    ()=>getSession,
    "getUserById",
    ()=>getUserById,
    "loginUser",
    ()=>loginUser,
    "registerUser",
    ()=>registerUser
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/crypto [external] (crypto, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$db$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/db.ts [app-route] (ecmascript)");
;
;
const SESSION_DURATION = 24 * 60 * 60 * 1000;
const sessions = new Map();
function hashPassword(password) {
    const salt = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__["randomBytes"])(16).toString("hex");
    const hash = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__["scryptSync"])(password, salt, 64).toString("hex");
    return `${salt}:${hash}`;
}
function verifyPassword(password, hash) {
    try {
        const [salt, storedHash] = hash.split(":");
        const computedHash = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__["scryptSync"])(password, salt, 64).toString("hex");
        return computedHash === storedHash;
    } catch (error) {
        console.error("[v0] Password verification error:", error);
        return false;
    }
}
async function registerUser(email, password, firstName, lastName, role = "student") {
    const userId = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__["randomBytes"])(16).toString("hex");
    const passwordHash = hashPassword(password);
    console.log("[v0] Registering user:", email, "role:", role);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$db$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["insertRecord"])("users", userId, {
        email: email.toLowerCase(),
        password_hash: passwordHash,
        first_name: firstName,
        last_name: lastName,
        role,
        avatar_url: null
    });
    return {
        id: userId,
        email,
        first_name: firstName,
        last_name: lastName,
        role,
        created_at: new Date().toISOString()
    };
}
async function loginUser(email, password) {
    console.log("[v0] Attempting login:", email);
    const row = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$db$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getRecord"])("users", email.toLowerCase());
    if (!row) {
        console.log("[v0] User not found:", email);
        return null;
    }
    if (!verifyPassword(password, row.password_hash)) {
        console.log("[v0] Invalid password for:", email);
        return null;
    }
    console.log("[v0] Login successful:", email);
    return {
        id: row.id,
        email: row.email,
        first_name: row.first_name,
        last_name: row.last_name,
        role: row.role,
        avatar_url: row.avatar_url,
        created_at: row.created_at
    };
}
async function getUserById(userId) {
    const row = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$db$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getRecord"])("users", userId);
    if (!row) return null;
    return {
        id: row.id,
        email: row.email,
        first_name: row.first_name,
        last_name: row.last_name,
        role: row.role,
        avatar_url: row.avatar_url,
        created_at: row.created_at
    };
}
function createSession(user) {
    const sessionId = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__["randomBytes"])(32).toString("hex");
    const expiresAt = Date.now() + SESSION_DURATION;
    sessions.set(sessionId, {
        userId: user.id,
        user,
        expiresAt
    });
    console.log("[v0] Session created:", sessionId);
    return sessionId;
}
function getSession(sessionId) {
    const session = sessions.get(sessionId);
    if (session && session.expiresAt > Date.now()) {
        return session;
    }
    sessions.delete(sessionId);
    return null;
}
function deleteSession(sessionId) {
    sessions.delete(sessionId);
}
}),
"[project]/lib/admin.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "deleteUser",
    ()=>deleteUser,
    "getAllUsers",
    ()=>getAllUsers,
    "getSystemStats",
    ()=>getSystemStats,
    "getUsersByRole",
    ()=>getUsersByRole,
    "updateUserRole",
    ()=>updateUserRole
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$db$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/db.ts [app-route] (ecmascript)");
;
async function getAllUsers() {
    const db = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$db$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDb"])();
    const stmt = db.prepare("SELECT id, email, first_name, last_name, role, created_at FROM users ORDER BY created_at DESC");
    const users = [];
    while(stmt.step()){
        const row = stmt.getAsObject();
        users.push({
            id: row.id,
            email: row.email,
            first_name: row.first_name,
            last_name: row.last_name,
            role: row.role,
            created_at: row.created_at
        });
    }
    stmt.free();
    return users;
}
async function getUsersByRole(role) {
    const db = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$db$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDb"])();
    const stmt = db.prepare("SELECT id, email, first_name, last_name, role, created_at FROM users WHERE role = ? ORDER BY created_at DESC");
    stmt.bind([
        role
    ]);
    const users = [];
    while(stmt.step()){
        const row = stmt.getAsObject();
        users.push({
            id: row.id,
            email: row.email,
            first_name: row.first_name,
            last_name: row.last_name,
            role: row.role,
            created_at: row.created_at
        });
    }
    stmt.free();
    return users;
}
async function getSystemStats() {
    const db = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$db$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDb"])();
    // Total users
    const userStmt = db.prepare("SELECT COUNT(*) as count FROM users");
    userStmt.step();
    const userRow = userStmt.getAsObject();
    const totalUsers = userRow.count || 0;
    userStmt.free();
    // Students
    const studentStmt = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'student'");
    studentStmt.step();
    const studentRow = studentStmt.getAsObject();
    const totalStudents = studentRow.count || 0;
    studentStmt.free();
    // Faculty
    const facultyStmt = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'faculty'");
    facultyStmt.step();
    const facultyRow = facultyStmt.getAsObject();
    const totalFaculty = facultyRow.count || 0;
    facultyStmt.free();
    // Courses
    const courseStmt = db.prepare("SELECT COUNT(*) as count FROM courses");
    courseStmt.step();
    const courseRow = courseStmt.getAsObject();
    const totalCourses = courseRow.count || 0;
    courseStmt.free();
    // Enrollments
    const enrollStmt = db.prepare("SELECT COUNT(*) as count FROM enrollments");
    enrollStmt.step();
    const enrollRow = enrollStmt.getAsObject();
    const totalEnrollments = enrollRow.count || 0;
    enrollStmt.free();
    return {
        totalUsers,
        totalStudents,
        totalFaculty,
        totalCourses,
        totalEnrollments
    };
}
async function deleteUser(userId) {
    const db = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$db$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDb"])();
    // Delete user enrollments
    const enrollStmt = db.prepare("DELETE FROM enrollments WHERE user_id = ?");
    enrollStmt.bind([
        userId
    ]);
    enrollStmt.step();
    enrollStmt.free();
    // Delete user submissions
    const submitStmt = db.prepare("DELETE FROM submissions WHERE user_id = ?");
    submitStmt.bind([
        userId
    ]);
    submitStmt.step();
    submitStmt.free();
    // Delete user
    const userStmt = db.prepare("DELETE FROM users WHERE id = ?");
    userStmt.bind([
        userId
    ]);
    userStmt.step();
    userStmt.free();
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$db$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["saveDb"])();
}
async function updateUserRole(userId, newRole) {
    const db = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$db$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDb"])();
    const stmt = db.prepare("UPDATE users SET role = ? WHERE id = ?");
    stmt.bind([
        newRole,
        userId
    ]);
    stmt.step();
    stmt.free();
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$db$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["saveDb"])();
}
}),
"[project]/app/api/admin/stats/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "GET",
    ()=>GET
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/auth.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$admin$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/admin.ts [app-route] (ecmascript)");
;
;
;
async function GET(request) {
    try {
        const sessionId = request.cookies.get("session_id")?.value;
        if (!sessionId) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: "Not authenticated"
            }, {
                status: 401
            });
        }
        const session = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getSession"])(sessionId);
        if (!session || session.user.role !== "admin") {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: "Unauthorized"
            }, {
                status: 403
            });
        }
        const stats = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$admin$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getSystemStats"])();
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(stats);
    } catch (error) {
        console.error("Error fetching stats:", error);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: "Failed to fetch stats"
        }, {
            status: 500
        });
    }
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__132eb6a8._.js.map