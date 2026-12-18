// Anti-leakage rule, mirrored client-side (demo mode + instant feedback). The real enforcement in
// Supabase mode is the guard_message_contacts() trigger in migration 0002. Keep both in sync.
const PHONE = /(^|[^0-9])(\+?91[ -]*)?[6-9]([ -]*[0-9]){9}([^0-9]|$)/;
const EMAIL = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i;

export function containsContact(body: string): boolean {
  return PHONE.test(body) || EMAIL.test(body);
}

export const CONTACT_MASKED_MESSAGE =
  "For your safety, phone numbers and emails stay hidden until you both choose to share contact details. Use the Share contact button instead.";

/** Thrown by sendMessage when the message holds a phone number or email before both people agreed. */
export class ContactMaskedError extends Error {
  readonly code = "CONTACT_MASKED" as const;
  constructor() {
    super(CONTACT_MASKED_MESSAGE);
    this.name = "ContactMaskedError";
  }
}
