import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

let client: SupabaseClient<Database> | null = null;

// Клиент для браузера: сессия в localStorage, вход через PKCE (код меняется на сессию сам).
export function supabaseBrowser() {
  client ??= createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { flowType: "pkce", persistSession: true, detectSessionInUrl: true } },
  );
  return client;
}
