import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";

/**
 * Cross-user isolation test for the incident journal (PRD §8, MVP acceptance).
 * Runs only against a real Supabase project with the migration applied:
 *   SUPABASE_TEST_URL, SUPABASE_TEST_ANON_KEY,
 *   SUPABASE_TEST_USER_A_EMAIL / _PASSWORD, SUPABASE_TEST_USER_B_EMAIL / _PASSWORD
 * Use a dedicated test project with two throwaway test users. Never production.
 */
const env = process.env;
const configured = !!(env.SUPABASE_TEST_URL && env.SUPABASE_TEST_ANON_KEY && env.SUPABASE_TEST_USER_A_EMAIL && env.SUPABASE_TEST_USER_B_EMAIL);

async function signedIn(email: string, password: string) {
  const client = createClient(env.SUPABASE_TEST_URL!, env.SUPABASE_TEST_ANON_KEY!, { auth: { persistSession: false } });
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return client;
}

describe.skipIf(!configured)("journal row level security", () => {
  it("user B cannot read, update or delete user A's incident; anonymous sees nothing", async () => {
    const a = await signedIn(env.SUPABASE_TEST_USER_A_EMAIL!, env.SUPABASE_TEST_USER_A_PASSWORD!);
    const b = await signedIn(env.SUPABASE_TEST_USER_B_EMAIL!, env.SUPABASE_TEST_USER_B_PASSWORD!);
    const anon = createClient(env.SUPABASE_TEST_URL!, env.SUPABASE_TEST_ANON_KEY!, { auth: { persistSession: false } });

    const { data: created, error } = await a.from("incidents").insert({ stage: "interview", what_was_asked: "rls-test" }).select().single();
    expect(error).toBeNull();
    const id = created!.id;

    const bRead = await b.from("incidents").select("*").eq("id", id);
    expect(bRead.data).toEqual([]);
    await b.from("incidents").update({ narrative: "tampered" }).eq("id", id);
    await b.from("incidents").delete().eq("id", id);
    const anonRead = await anon.from("incidents").select("*").eq("id", id);
    expect(anonRead.data ?? []).toEqual([]);

    const aRead = await a.from("incidents").select("*").eq("id", id).single();
    expect(aRead.data?.narrative).toBe("");

    // Owner deletion works.
    await a.from("incidents").delete().eq("id", id);
    const gone = await a.from("incidents").select("*").eq("id", id);
    expect(gone.data).toEqual([]);
  });
});
