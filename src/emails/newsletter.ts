// Manual newsletter sender. Run with:  npx tsx src/emails/newsletter.ts
// The actual logic lives in ../lib/newsletter so the cron route shares it.

import { sendWeeklyNewsletter } from "../lib/newsletter";

sendWeeklyNewsletter()
  .then((r) => {
    if (r.skipped) console.log("Skipped:", r.skipped);
    else console.log(`✓ Sent ${r.jobCount} jobs to ${r.sent} subscribers.`);
  })
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
