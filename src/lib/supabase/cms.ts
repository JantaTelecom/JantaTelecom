import "server-only";

export const CMS_CONNECTION_WARNING =
  "Supabase CMS is unavailable. Verify the Supabase keys belong to the same project, apply migrations 001_janta_admin.sql through 005_page_content_and_leads.sql, then restart the server.";

export const CMS_MUTATION_ERROR =
  "Supabase CMS is unavailable. Check the Supabase URL and private service key before saving changes.";

export function logCmsFailure(resource: string, error: unknown): void {
  const details = error && typeof error === "object"
    ? {
        code: "code" in error ? error.code : undefined,
        message: "message" in error ? error.message : undefined,
        details: "details" in error ? error.details : undefined,
        hint: "hint" in error ? error.hint : undefined,
      }
    : { message: String(error) };
  console.error("[admin-cms] request failed", {
    resource,
    error: details,
  });
}
