// Phone number validation and normalization utility

/**
 * Normalizes phone numbers to standard 10-digit Indian mobile number format.
 * Strips out spaces, dashes, leading zeroes, and '+91'.
 */
export function normalizePhone(raw: string): string {
  if (!raw) return '';
  // Remove all non-digits except +
  let cleaned = raw.trim().replace(/[^\d+]/g, '');

  if (cleaned.startsWith('+91')) {
    cleaned = cleaned.substring(3);
  } else if (cleaned.startsWith('91') && cleaned.length === 12) {
    cleaned = cleaned.substring(2);
  } else if (cleaned.startsWith('0') && cleaned.length === 11) {
    cleaned = cleaned.substring(1);
  }

  return cleaned.trim();
}

/**
 * Validates whether string is a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.
 */
export function isValidPhone(phone: string): boolean {
  const normalized = normalizePhone(phone);
  return /^[6-9]\d{9}$/.test(normalized);
}

/**
 * Formats 10-digit phone for human display: "+91 98765 43210"
 */
export function formatPhoneDisplay(phone: string): string {
  const norm = normalizePhone(phone);
  if (norm.length === 10) {
    return `+91 ${norm.slice(0, 5)} ${norm.slice(5)}`;
  }
  return phone;
}

