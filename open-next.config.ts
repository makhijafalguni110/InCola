import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Default config: no R2 incremental cache needed (all pages are dynamic or static; no ISR yet).
export default defineCloudflareConfig();
