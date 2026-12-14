import { createClient } from '@supabase/supabase-js';
import { env } from './env.js';

// This client is server-only. Never expose SUPABASE_SERVICE_ROLE_KEY to Vite.
export const supabase = createClient(
  env.supabaseUrl,
  env.supabaseServiceRoleKey,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  },
);
