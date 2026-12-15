/**
 * Upsert the file-based question bank into Supabase.
 * Loads `.env.local` automatically (same vars as the Next.js app).
 *
 * Usage: npm run seed:questions
 */
import { existsSync, readFileSync } from "fs";
import { resolve } from "path";
import { collectQuestionBank } from "../lib/questions/collectQuestionBank";
import { filterShippableQuestions } from "../lib/questions/shippableQuestions";
import { validateQuestionBank } from "../lib/questions/validatePracticeQuestion";
import { practiceQuestionToRow } from "../lib/supabase/mappers";
import { createClient } from "@supabase/supabase-js";

function loadEnvLocal(): void {
  const path = resolve(process.cwd(), ".env.local");
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || trimmed.startsWith("/*")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

loadEnvLocal();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const placeholderKey =
  !serviceKey ||
  serviceKey === "your_service_role_key" ||
  serviceKey.includes("your_service");

if (!url || placeholderKey) {
  console.error(`
Cannot seed: Supabase env missing or invalid.

Add to .env.local:
  NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
  SUPABASE_SERVICE_ROLE_KEY=<service_role secret>

Get the service role key from Supabase Dashboard → Project Settings → API
(service_role, not the anon/publishable key). Never commit it or expose it in the browser.

Then run: npm run seed:questions
`);
  process.exit(1);
}

const bank = filterShippableQuestions(collectQuestionBank());
const issues = validateQuestionBank(bank);
if (issues.length > 0) {
  console.error("Validation failed:", issues.slice(0, 5));
  process.exit(1);
}

const seedTime = new Date().toISOString();
const rows = bank.map((q) => {
  const status = q.status ?? "reviewed";
  const row = practiceQuestionToRow({
    ...q,
    status: status === "draft" ? "draft" : "reviewed",
  });
  return {
    ...row,
    status: status === "draft" ? "draft" : "reviewed",
    reviewed_at: status === "draft" ? null : seedTime,
    updated_at: seedTime,
  };
});

const supabase = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function main() {
  const chunkSize = 100;
  for (let i = 0; i < rows.length; i += chunkSize) {
    const chunk = rows.slice(i, i + chunkSize);
    const { error } = await supabase.from("practice_questions").upsert(chunk);
    if (error) {
      console.error(error.message);
      process.exit(1);
    }
    console.log(`Upserted ${Math.min(i + chunkSize, rows.length)} / ${rows.length}`);
  }
  console.log(`Done — ${rows.length} questions seeded.`);
}

void main();