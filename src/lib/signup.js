// Pure helpers for the "join the list" form (tested in tests/signup.test.js).

// A practical email check: something@something.ending, no spaces. Not a full RFC parser — Mailchimp
// does the final validation; this just catches typos before sending.
export function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value).trim());
}

// Mailchimp's embedded form posts to `.../subscribe/post?u=…&id=…` and redirects to its own page.
// The same URL with `post-json` and a `c=<callback>` parameter answers with JSONP instead, which a
// static site can read without leaving the page. That's how our fully custom form talks to Mailchimp.
export function toJsonpUrl(action, fields, callback) {
  const url = action.replace('/subscribe/post?', '/subscribe/post-json?');
  const query = Object.entries(fields)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join('&');
  return `${url}&${query}&c=${encodeURIComponent(callback)}`;
}

// Mailchimp's error messages contain HTML links and sometimes an "0 - " field prefix; show plain text.
export function cleanMessage(msg) {
  return String(msg)
    .replace(/<[^>]*>/g, '')
    .replace(/^\d+\s*-\s*/, '')
    .trim();
}
