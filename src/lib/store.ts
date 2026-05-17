import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import type { InterviewSession, User } from "./types";

const DATA_DIR = path.join(process.cwd(), ".data");

interface Database {
  users: User[];
  sessions: InterviewSession[];
}

const defaultDb: Database = { users: [], sessions: [] };

async function ensureDataDir() {
  await mkdir(DATA_DIR, { recursive: true });
}

function dbPath() {
  return path.join(DATA_DIR, "db.json");
}

async function readDb(): Promise<Database> {
  await ensureDataDir();
  try {
    const raw = await readFile(dbPath(), "utf-8");
    return JSON.parse(raw) as Database;
  } catch {
    return structuredClone(defaultDb);
  }
}

async function writeDb(db: Database) {
  await ensureDataDir();
  await writeFile(dbPath(), JSON.stringify(db, null, 2), "utf-8");
}

export async function getUserByEmail(email: string) {
  const db = await readDb();
  return db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
}

export async function getUserById(id: string) {
  const db = await readDb();
  return db.users.find((u) => u.id === id);
}

export async function createUser(user: User) {
  const db = await readDb();
  db.users.push(user);
  await writeDb(db);
  return user;
}

export async function updateUser(id: string, patch: Partial<User>) {
  const db = await readDb();
  const index = db.users.findIndex((u) => u.id === id);
  if (index === -1) return null;
  db.users[index] = { ...db.users[index], ...patch };
  await writeDb(db);
  return db.users[index];
}

export async function createSession(session: InterviewSession) {
  const db = await readDb();
  db.sessions.push(session);
  await writeDb(db);
  return session;
}

export async function getSession(id: string) {
  const db = await readDb();
  return db.sessions.find((s) => s.id === id);
}

export async function updateSession(
  id: string,
  patch: Partial<InterviewSession>
) {
  const db = await readDb();
  const index = db.sessions.findIndex((s) => s.id === id);
  if (index === -1) return null;
  db.sessions[index] = { ...db.sessions[index], ...patch };
  await writeDb(db);
  return db.sessions[index];
}

export async function getSessionsForUser(userId: string) {
  const db = await readDb();
  return db.sessions
    .filter((s) => s.userId === userId)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
}
