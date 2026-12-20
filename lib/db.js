import 'server-only';
import postgres from 'postgres';

let sql;
export function db() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not configured');
  sql ??= postgres(process.env.DATABASE_URL, { max: 1, idle_timeout: 15, connect_timeout: 10, prepare: false });
  return sql;
}
