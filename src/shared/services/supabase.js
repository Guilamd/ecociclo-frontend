import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseKey = import.meta.env.VITE_SUPABASE_KEY?.trim();

if (!supabaseUrl) {
  console.error(
    '[EcoCiclo] Variável de ambiente obrigatória ausente: VITE_SUPABASE_URL. Configure-a no arquivo .env.'
  );
}

if (!supabaseKey) {
  console.error(
    '[EcoCiclo] Variável de ambiente obrigatória ausente: VITE_SUPABASE_KEY. Configure-a no arquivo .env.'
  );
}

export const supabase =
  supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;