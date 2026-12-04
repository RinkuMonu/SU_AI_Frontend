export interface SanitizedUserNames {
  firstName: string;
  lastName: string;
  fullName: string;
}

/**
 * Returns true when a name string is blank, digits/phone only (e.g. "0041"),
 * or an auto-generated placeholder such as "User", "User 0041", or "user_1234".
 */
export function isPlaceholderUserName(val?: unknown): boolean {
  if (typeof val !== 'string') return true;
  const trimmed = val.trim();
  if (!trimmed) return true;
  if (/^\+?\d[\d\s-]*$/.test(trimmed)) return true;
  if (/^(user|guest|creator|merchant)[_-]/i.test(trimmed)) return true;
  if (/^(user|guest|creator|merchant)(\s+[\d_-]*|\s*)$/i.test(trimmed)) return true;
  return false;
}

/**
 * Extracts clean firstName, lastName, and fullName from any backend user/profile payload
 * while stripping placeholder values like "User 0041" or raw phone digits.
 */
export function sanitizeUserNames(
  raw: Record<string, any> | null | undefined,
  extra?: Record<string, any> | null | undefined
): SanitizedUserNames {
  const a = raw || {};
  const b = extra || {};

  const pickValid = (...candidates: Array<unknown>): string => {
    for (const c of candidates) {
      if (typeof c === 'string' && !isPlaceholderUserName(c)) {
        return c.trim();
      }
    }
    return '';
  };

  let firstName = pickValid(a.firstName, b.firstName, a.first_name, b.first_name);
  let lastName = pickValid(a.lastName, b.lastName, a.last_name, b.last_name);

  const validFullCandidate = pickValid(
    a.fullName,
    b.fullName,
    a.full_name,
    b.full_name,
    a.name,
    b.name,
    a.username,
    b.username
  );

  if (validFullCandidate && (!firstName || !lastName)) {
    const parts = validFullCandidate.split(/\s+/).filter(Boolean);
    if (!firstName && parts[0] && !isPlaceholderUserName(parts[0])) {
      firstName = parts[0];
    }
    if (!lastName && parts.length > 1) {
      const rest = parts.slice(1).join(' ').trim();
      if (!isPlaceholderUserName(rest)) {
        lastName = rest;
      }
    }
  }

  const combined = `${firstName} ${lastName}`.trim();
  const fullName = combined || validFullCandidate || '';

  return {
    firstName,
    lastName,
    fullName,
  };
}
