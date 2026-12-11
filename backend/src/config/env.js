import dotenv from 'dotenv';

// Load the backend-local env file regardless of whether the server is started
// from the repository root or from the backend directory. Deployment-provided
// environment variables still take precedence because dotenv does not override
// existing process values by default.
dotenv.config({ path: new URL('../../.env', import.meta.url) });

const requiredEnvironmentVariables = [
  'SUPABASE_URL',
  'SUPABASE_SERVICE_ROLE_KEY',
  'ADMIN_SECRET',
];

const missingVariables = requiredEnvironmentVariables.filter(
  (name) => !process.env[name],
);

if (missingVariables.length > 0) {
  throw new Error(
    `Missing required backend environment variables: ${missingVariables.join(', ')}`,
  );
}

export const env = {
  supabaseUrl: process.env.SUPABASE_URL,
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  adminSecret: process.env.ADMIN_SECRET,
  port: Number.parseInt(process.env.PORT ?? '5000', 10),
  frontendOrigin: process.env.FRONTEND_ORIGIN ?? 'http://localhost:3000',
  fireworksApiKey: process.env.FIREWORKS_API_KEY ?? '',
  fireworksModel:
    process.env.FIREWORKS_MODEL ??
    'accounts/fireworks/models/nemotron-lightning-3p5-30b-a3b',
  fireworksBaseUrl:
    process.env.FIREWORKS_BASE_URL ?? 'https://api.fireworks.ai/inference/v1',
  fireworksTimeoutMs: Number.parseInt(process.env.FIREWORKS_TIMEOUT_MS ?? '12000', 10),
};
