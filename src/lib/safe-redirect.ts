/**
 * Resolve a user-supplied `next` value to a same-origin URL to redirect to.
 *
 * `next` comes from the query string, so anyone can craft a sign-in link with
 * it. Concatenating it onto the origin (`${origin}${next}`) lets values such as
 * `@evil.com` or `.evil.com` change the host. Instead, resolve it against the
 * origin and only accept the result if it stays on that origin and `next` was
 * a root-relative path. Anything else falls back to the home page.
 */
export function safeRedirectUrl(next: string | null | undefined, origin: string): URL {
  const home = new URL("/", origin);

  if (!next || !next.startsWith("/")) return home;

  let target: URL;
  try {
    target = new URL(next, origin);
  } catch {
    return home;
  }

  // "//evil.com" and "/\evil.com" are protocol-relative and leave the origin.
  if (target.origin !== home.origin) return home;

  return target;
}
