/**
 * De fire opslag, handoff-indløsningen har brug for.
 * KANONISK UDGAVE, hold filerne ens.
 *
 * `getUserByEmail` er fjernet 2026-12-03: intet kaldte den. Tilbage står
 * præcis det, `server/handoff-auth.ts` bruger i begge repoer.
 *
 * Klienten hentes gennem `hentAdmin()` ved hvert kald, ikke som en konstant
 * ved import. Det er bevidst: mangler Supabase-nøglerne, skal DETTE fejle, og
 * ikke hele tjenesten ved opstart — i18n udstiller også oversættelserne, som
 * alle sitene læser.
 */
import { type User, type HandoffToken } from "./schema";
import { hentAdmin } from "./supabase-db";

export class SupabaseAuthStorage {
  /** Brugeren bag en indløst kode. */
  async getUser(id: number): Promise<User | undefined> {
    const { data, error } = await hentAdmin()
      .from('users')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return undefined; // ingen rækker
      throw error;
    }

    return data as User;
  }

  /**
   * Slå koden op på dens SHA-256. Selve koden står ingen steder i basen, så en
   * læsning af tabellen giver ikke adgang til noget.
   */
  async getHandoffTokenByCodeHash(codeHash: string): Promise<HandoffToken | undefined> {
    const { data, error } = await hentAdmin()
      .from('handoff_tokens')
      .select('*')
      .eq('code_hash', codeHash)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return undefined; // ingen rækker
      throw error;
    }

    return data as HandoffToken;
  }

  /**
   * Brug koden — én gang. Betingelsen `.is('redeemed_at', null)` ligger i
   * SKRIVNINGEN, ikke i en læsning inden, så to samtidige forsøg ikke kan
   * slippe igennem begge: taberen får nul rækker tilbage og et `false`.
   */
  async redeemHandoffToken(tokenId: number): Promise<boolean> {
    const { data, error } = await hentAdmin()
      .from('handoff_tokens')
      .update({ redeemed_at: new Date().toISOString() })
      .eq('id', tokenId)
      .is('redeemed_at', null)
      .select();

    if (error) throw error;

    return !!data && data.length > 0;
  }

  /** Oprydning: koder lever et minut, rækkerne behøver ikke leve længere. */
  async deleteExpiredHandoffTokens(): Promise<number> {
    const now = new Date().toISOString();

    const { data, error } = await hentAdmin()
      .from('handoff_tokens')
      .delete()
      .lt('expires_at', now)
      .select();

    if (error) throw error;

    return data?.length || 0;
  }
}

export const supabaseAuth = new SupabaseAuthStorage();
