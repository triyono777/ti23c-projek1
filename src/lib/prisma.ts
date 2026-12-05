import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import Database from "better-sqlite3";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function resolveSqliteUrl(): string {
  const envUrl = process.env.DATABASE_URL;
  if (process.env.VERCEL) {
    if (envUrl && envUrl.startsWith("file:/tmp/")) {
      return envUrl;
    }
    return `file:${path.join(os.tmpdir(), "student_tasks.db")}`;
  }
  if (envUrl && envUrl.startsWith("file:")) {
    return envUrl;
  }
  return `file:${path.join(os.tmpdir(), "student_tasks.db")}`;
}

function ensureSqliteSchema(dbUrl: string): void {
  const filePath = dbUrl.replace(/^file:/, "");
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const db = new Database(filePath);
  db.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS "users" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "name" TEXT NOT NULL,
      "email" TEXT NOT NULL,
      "password_hash" TEXT NOT NULL,
      "timezone" TEXT NOT NULL DEFAULT 'Asia/Jakarta',
      "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updated_at" DATETIME NOT NULL
    );
    CREATE UNIQUE INDEX IF NOT EXISTS "users_email_key" ON "users"("email");

    CREATE TABLE IF NOT EXISTS "courses" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "user_id" TEXT NOT NULL,
      "name" TEXT NOT NULL,
      "color" TEXT NOT NULL DEFAULT '#3B82F6',
      "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updated_at" DATETIME NOT NULL,
      CONSTRAINT "courses_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
    );
    CREATE INDEX IF NOT EXISTS "courses_user_id_idx" ON "courses"("user_id");

    CREATE TABLE IF NOT EXISTS "tasks" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "user_id" TEXT NOT NULL,
      "course_id" TEXT NOT NULL,
      "title" TEXT NOT NULL,
      "description" TEXT,
      "reference_url" TEXT,
      "deadline" DATETIME NOT NULL,
      "priority" TEXT NOT NULL DEFAULT 'MEDIUM',
      "status" TEXT NOT NULL DEFAULT 'TODO',
      "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updated_at" DATETIME NOT NULL,
      CONSTRAINT "tasks_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
      CONSTRAINT "tasks_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "courses" ("id") ON DELETE CASCADE ON UPDATE CASCADE
    );
    CREATE INDEX IF NOT EXISTS "tasks_user_id_deadline_idx" ON "tasks"("user_id", "deadline");
    CREATE INDEX IF NOT EXISTS "tasks_course_id_idx" ON "tasks"("course_id");

    CREATE TABLE IF NOT EXISTS "notifications" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "user_id" TEXT NOT NULL,
      "task_id" TEXT NOT NULL,
      "type" TEXT NOT NULL,
      "message" TEXT NOT NULL,
      "is_read" INTEGER NOT NULL DEFAULT 0,
      "sent_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
      CONSTRAINT "notifications_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "tasks" ("id") ON DELETE CASCADE ON UPDATE CASCADE
    );
    CREATE UNIQUE INDEX IF NOT EXISTS "notifications_task_id_type_key" ON "notifications"("task_id", "type");
    CREATE INDEX IF NOT EXISTS "notifications_user_id_is_read_idx" ON "notifications"("user_id", "is_read");
  `);
  db.close();
}

function createPrismaClient(): PrismaClient {
  const url = resolveSqliteUrl();
  ensureSqliteSchema(url);
  const adapter = new PrismaBetterSqlite3({ url });
  return new PrismaClient({ adapter });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
