/**
 * Pure helpers for the Rewuu Feedback Forms Netlify extension.
 * No SDK dependency so they can be tested directly with `node --test`.
 */

export const ALLOWED_HOSTNAMES = ["rewuu.com", "www.rewuu.com"] as const;

export type UrlCheck =
  | { ok: true; url: string }
  | { ok: false; error: string };

export interface SnippetOptions {
  formUrl: string;
  label?: string;
  newTab?: boolean;
}

/** Escapes text for use in HTML text nodes and quoted attributes. */
export function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Accepts only https links on rewuu.com with a /f/<form-id> path.
 * Rejects javascript:, data:, http, credentials, and foreign hosts.
 */
export function validateFormUrl(value: unknown): UrlCheck {
  if (typeof value !== "string" || value.trim() === "") {
    return { ok: false, error: "Add a Rewuu form URL such as https://rewuu.com/f/your-form" };
  }

  let parsed: URL;
  try {
    parsed = new URL(value.trim());
  } catch {
    return { ok: false, error: "That does not look like a valid URL." };
  }

  if (parsed.protocol !== "https:") {
    return { ok: false, error: "The form URL must start with https:// (javascript:, data: and http are not accepted)." };
  }

  if (parsed.username || parsed.password) {
    return { ok: false, error: "The form URL must not contain login credentials." };
  }

  const host = parsed.hostname.toLowerCase();
  if (!ALLOWED_HOSTNAMES.includes(host as (typeof ALLOWED_HOSTNAMES)[number])) {
    return { ok: false, error: "The form URL must be on rewuu.com." };
  }

  const segments = parsed.pathname.split("/").filter(Boolean);
  if (segments.length !== 2 || segments[0] !== "f" || !/^[A-Za-z0-9_-]{3,64}$/.test(segments[1])) {
    return { ok: false, error: "The form URL must look like https://rewuu.com/f/your-form" };
  }

  return { ok: true, url: parsed.toString() };
}

/** Builds the plain HTML fragment. No scripts, no remote assets, no tracking. */
export function buildSnippet(options: SnippetOptions): string {
  const check = validateFormUrl(options.formUrl);
  if (!check.ok) throw new Error(check.error);

  const label = escapeHtml(options.label || "Share feedback");
  const href = escapeHtml(check.url);
  const target = options.newTab === false ? "" : ` target="_blank"`;
  const rel = options.newTab === false ? "" : ` rel="noopener"`;

  return [
    `<a class="rewuu-feedback-link" href="${href}"${target}${rel}`,
    `   style="display:inline-flex;align-items:center;gap:8px;padding:10px 16px;border-radius:8px;background:#08090a;color:#f7f8f8;font:600 14px/1.2 system-ui,sans-serif;text-decoration:none">`,
    `  ${label}`,
    `</a>`,
  ].join("\n");
}
