import "server-only";
import pg from "pg";
import { postgresTypes } from "./postgres-types";

const { Pool } = pg;

let pool: pg.Pool | undefined;

export function isPostgresConfigured() {
  return Boolean(process.env.DATABASE_URL);
}

export function getPostgresPool() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not configured.");
  }

  pool ??= new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.POSTGRES_SSL === "disable" ? false : { rejectUnauthorized: false },
    types: postgresTypes,
    // 接続・クエリが無期限に待たないようにする（DB起床待ち等で保存が
    // 完了も失敗もしないまま止まるのを防ぎ、失敗として画面に出す）。
    connectionTimeoutMillis: 10_000,
    query_timeout: 20_000,
    idleTimeoutMillis: 30_000,
    max: 5,
  });

  return pool;
}
