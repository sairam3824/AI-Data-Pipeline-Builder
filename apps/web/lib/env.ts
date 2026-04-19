import { z } from "zod";

const isProduction = process.env.APP_ENV === "production";

function devDefault(value: string | undefined, fallback: string) {
  return value ?? (isProduction ? undefined : fallback);
}

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  NEXTAUTH_SECRET: z.string().min(1),
  NEXTAUTH_URL: z.string().min(1).optional(),
  APP_URL: z.string().min(1),
  WORKER_BASE_URL: z.string().min(1),
  REDIS_URL: z.string().min(1).optional(),
  ENCRYPTION_SECRET: z.string().min(32),
  FILE_STORAGE_ROOT: z.string().min(1),
  OPENROUTER_API_KEY: z.string().optional(),
  OPENROUTER_BASE_URL: z.string().default("https://openrouter.ai/api/v1"),
  OPENROUTER_MODEL: z.string().default("openai/gpt-4o-mini"),
  OPENROUTER_APP_NAME: z.string().default("AI Data Pipeline Builder"),
  OPENROUTER_APP_URL: z.string().default("http://localhost:3000")
});

export const env = envSchema.parse({
  DATABASE_URL: devDefault(
    process.env.DATABASE_URL,
    "postgresql://pipeline:pipeline@localhost:5432/pipeline_builder?schema=public"
  ),
  NEXTAUTH_SECRET: devDefault(process.env.NEXTAUTH_SECRET, "development-nextauth-secret"),
  NEXTAUTH_URL: process.env.NEXTAUTH_URL,
  APP_URL: devDefault(process.env.APP_URL, "http://localhost:3000"),
  WORKER_BASE_URL: devDefault(process.env.WORKER_BASE_URL, "http://localhost:8000"),
  REDIS_URL: process.env.REDIS_URL,
  ENCRYPTION_SECRET: devDefault(
    process.env.ENCRYPTION_SECRET,
    "0123456789abcdef0123456789abcdef"
  ),
  FILE_STORAGE_ROOT: devDefault(process.env.FILE_STORAGE_ROOT, "../../storage"),
  OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY,
  OPENROUTER_BASE_URL: process.env.OPENROUTER_BASE_URL,
  OPENROUTER_MODEL: process.env.OPENROUTER_MODEL,
  OPENROUTER_APP_NAME: process.env.OPENROUTER_APP_NAME,
  OPENROUTER_APP_URL: process.env.OPENROUTER_APP_URL
});
