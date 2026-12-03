/**
 * Supabase-klienten med service-nøglen.  ──  KANONISK UDGAVE, hold filerne ens.
 *
 * Den omgår RLS, og det er nødvendigt: `handoff_tokens` og `users` har RLS slået
 * til med NUL politikker (målt 2026-12-03), så en anon-nøgle får tomme svar og
 * indløsningen ville altid svare "Invalid handoff code".
 *
 * TO NAVNE ACCEPTERES. pdf havde `SUPABASE_KEY` med kommentaren "using same key
 * since service role key not available", i18n krævede
 * `SUPABASE_SERVICE_ROLE_KEY`, og heartbeat har `SUPABASE_SERVICE_KEY`. Tre
 * repos, tre navne. Her foretrækkes service-nøglen og `SUPABASE_KEY` bruges
 * kun, hvis den ikke findes — så virker begge opsætninger, uden at nogen skal
 * ændre et miljø for at kunne udrulle.
 *
 * DEN KASTER IKKE VED IMPORT. Mangler nøglerne, bliver klienten null, og det er
 * `hentAdmin()`, der siger fra — så en manglende login-variabel ikke tager
 * resten af tjenesten ned.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = process.env.SUPABASE_URL;
const noegle =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.SUPABASE_SERVICE_KEY ||
  process.env.SUPABASE_KEY;

if (!url || !noegle) {
  console.warn(
    '[AUTH] SUPABASE_URL eller service-noeglen mangler — handoff-indloesning virker ikke.',
  );
}

const klient: SupabaseClient | null =
  url && noegle
    ? createClient(url, noegle, {
        auth: { autoRefreshToken: false, persistSession: false },
      })
    : null;

export function hentAdmin(): SupabaseClient {
  if (!klient) {
    throw new Error(
      'Supabase er ikke konfigureret: saet SUPABASE_URL og SUPABASE_SERVICE_ROLE_KEY.',
    );
  }
  return klient;
}
