/**
 * Server-safe HTML sanitizer — strips dangerous elements without external dependencies.
 * Allowed: structural/text tags. Removed: script, style, iframe, event handlers, javascript: URIs.
 *
 * Runs to a fixed point (re-applies until the output stops changing) instead of a single pass.
 * A single pass is vulnerable to tag-splitting mutation XSS: stripping "<script>" out of
 * "<scr<script>ipt>...</scr</script>ipt>" leaves the leftover fragments "<scr" + "ipt>" spliced
 * back together into a brand new "<script>" tag. Iterating until stable removes what the
 * previous pass's removal inadvertently reassembled.
 */
function sanitizeOnce(html: string): string {
  return html
    .replace(/<\/?(script|style)\b[^>]*>/gi, '')
    .replace(/<\/?(iframe|object|embed|applet|form|input|button|select|meta|link|base)\b[^>]*>/gi, '')
    .replace(/\s+on\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]*)/gi, '')
    .replace(/(href|src|action)\s*=\s*["']?\s*(javascript|data):[^"'>\s]*["']?/gi, '$1="#"');
}

export function sanitizeHtml(html: string): string {
  if (!html) return '';
  let current = html;
  for (let i = 0; i < 10; i++) {
    const next = sanitizeOnce(current);
    if (next === current) return next;
    current = next;
  }
  return current;
}
