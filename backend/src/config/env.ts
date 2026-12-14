import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  PORT: z.coerce.number().int().positive().default(3333),
  DATABASE_URL: z.url(),
  // Origin of the web app: the only one allowed to call the API with the
  // session cookie. Kept as browsers send it (scheme://host[:port], no path).
  CORS_ORIGIN: z
    .url()
    .default('http://localhost:3000')
    .transform((url) => new URL(url).origin),
});

export type Env = z.infer<typeof envSchema>;

// Used by ConfigModule: the app refuses to start with a missing or invalid
// variable instead of failing later, in the middle of a request.
export function validateEnv(config: Record<string, unknown>): Env {
  const parsed = envSchema.safeParse(config);

  if (!parsed.success) {
    throw new Error(
      `Invalid environment variables. Copy .env.example to .env and fill it in.\n${z.prettifyError(parsed.error)}`,
    );
  }

  return parsed.data;
}
