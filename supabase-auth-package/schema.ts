/**
 * Typer for de tabeller auth-pakken læser direkte i Supabase.
 * KANONISK UDGAVE, hold filerne ens.
 *
 * Kun de felter, der faktisk læses. Tidsstempler er `string`: Supabase leverer
 * dem som JSON-tekst, ikke som `Date`. i18n's udgave sagde `Date`, hvilket var
 * en usandhed over for oversætteren — den slap igennem, fordi værdierne kun
 * blev sendt videre til `new Date(...)`.
 */

/** Række i `users`. */
export interface User {
  id: number;
  user_email: string;
  first_name: string;
  last_name: string;
  sub_type: number;
}

/** Række i `handoff_tokens`. */
export interface HandoffToken {
  id: number;
  user_id: number;
  code_hash: string;
  expires_at: string;
  redeemed_at: string | null;
  created_at?: string | null;
  ip_address?: string | null;
}
