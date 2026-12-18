// Anti-leakage rule, mirrored client-side (demo mode + instant feedback). The real enforcement in
// Supabase mode is the guard_message_contacts() trigger in migrations 0002/0003. Keep both in sync.
const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
const ODD_DIGITS = "०१२३४५६७८९٠١٢٣٤٥٦٧٨٩"; // Devanagari + Arabic-Indic (full-width is handled by NFKC)

/** Mirror of public.contact_in_text() in migration 0003: normalise, then look for a phone number or email. */
export function containsContact(body: string): boolean {
  let t = body.normalize("NFKC").toLowerCase();
  t = [...t].map((ch) => { const i = ODD_DIGITS.indexOf(ch); return i < 0 ? ch : String(i % 10); }).join("");
  WORDS.forEach((w, i) => { t = t.split(w).join(String(i)); });
  t = t.replace(/(?<=[0-9])[-. _/()*]{1,3}(?=[0-9])/g, "");
  return /(^|[^0-9])((\+|00)?91|0)?[6-9][0-9]{9}([^0-9]|$)/.test(t)
    || /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/.test(t)
    || /[a-z0-9._-]+ *[[({]? *at *[\])}]? *[a-z0-9-]+ *[[({]? *dot *[\])}]? *[a-z]{2,}/.test(t)
    || /[a-z0-9._-]+ *[[({] *at *[\])}] *[a-z0-9-]+\.[a-z]{2,}/.test(t);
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

/** Thrown by sendMessage when the other person has blocked you. Kept vague on purpose. */
export class BlockedError extends Error {
  readonly code = "BLOCKED" as const;
  constructor() {
    super("You can't message this person.");
    this.name = "BlockedError";
  }
}
