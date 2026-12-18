// Support contact values. Leave a value empty until the founders have a real one:
// empty values render as a disabled "Coming soon" row. Never invent contact details.
export const SUPPORT: {
  phone: string; // e.g. "+919XXXXXXXXX"
  whatsapp: string; // digits with country code, e.g. "919XXXXXXXXX"
  email: string;
  hours: string;
  replyPromise: string;
} = {
  phone: "",
  whatsapp: "",
  email: "",
  hours: "10am–8pm, Mon–Sat",
  replyPromise: "We reply within 2 hours",
};
