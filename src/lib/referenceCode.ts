import { randomUUID } from "node:crypto";

/** Generates a human-readable reference code (e.g. `GLM-2026-7K2QF9`) for
 *  receipts and confirmations across the giving, book order, RSVP, and
 *  contact API routes. Not a security token — just a support-lookup id. */
export function generateReferenceCode(prefix: string): string {
  const year = new Date().getFullYear();
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `${prefix}-${year}-${random}`;
}

/** Generates an actual bearer capability token — used where the value
 *  itself is the only thing standing between a request and a paid
 *  resource (e.g. `BookOrderItem.downloadToken` in `/api/books/download`).
 *  Backed by `crypto.randomUUID()` (122 bits of CSPRNG entropy), unlike
 *  `generateReferenceCode()` above, which is `Math.random()`-based and
 *  explicitly not safe for this. */
export function generateSecureToken(): string {
  return randomUUID().replace(/-/g, "");
}
