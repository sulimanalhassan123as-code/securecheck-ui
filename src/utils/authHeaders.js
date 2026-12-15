import { supabase } from "./supabaseClient";

/**
 * Returns an Authorization header carrying the signed-in user's Supabase token.
 * The API now trusts this token instead of a userEmail in the URL, so anyone
 * without a session gets an empty object and simply sees no personal data.
 */
export async function authHeaders() {
  try {
    const { data } = await supabase.auth.getSession();
    const token = data?.session?.access_token;
    return token ? { Authorization: `Bearer ${token}` } : {};
  } catch {
    return {};
  }
}
