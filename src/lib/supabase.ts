import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { supabaseKey, supabaseUrl } from "./portal";

let client: SupabaseClient | undefined;

/** Browser only. The login lives in this tab: closing it logs you out, and the next visit needs a new code. */
export function db(): SupabaseClient {
  client ??= createClient(supabaseUrl, supabaseKey, {
    auth: { storage: window.sessionStorage, detectSessionInUrl: false },
  });
  return client;
}

/** Errors the database functions raise on purpose, worded for people. Anything else is ours to hide. */
const spoken = ["22023", "42501", "28000"];

export function explain(error: { code?: string; message: string }): string {
  if (error.code && spoken.includes(error.code)) return error.message;
  console.error(error);
  return "Something went wrong and nothing was saved. Check your connection and try again.";
}

/** Runs one of the database functions. Throws an Error whose message can be shown as it is. */
export async function call(fn: string, args: Record<string, unknown> = {}): Promise<unknown> {
  const { data, error } = await db().rpc(fn, args);
  if (error) throw new Error(explain(error));
  return data;
}

/** Every row the person may see. The API returns at most 1000 at a time, so this asks until it runs out. */
export async function readAll<T>(table: string, order: string, match: Record<string, string> = {}): Promise<T[]> {
  const page = 1000;
  const rows: T[] = [];
  for (;;) {
    const { data, error } = await db()
      .from(table)
      .select("*")
      .match(match)
      .order(order)
      .range(rows.length, rows.length + page - 1);
    if (error) throw new Error("This could not be loaded. Check your connection and reload the page.");
    rows.push(...(data as T[]));
    if (data.length < page) return rows;
  }
}
