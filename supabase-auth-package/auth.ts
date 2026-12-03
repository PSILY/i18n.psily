/**
 * Udstedelse af den fælles JWT.  ──  KANONISK UDGAVE, hold filerne identiske.
 *
 * Denne mappe findes i både pdf.psilyou og i18n.psily, og de to kopier SKAL
 * være byte for byte ens. Admins `scripts/tjek_auth_pakke.mjs` siger fra, hvis
 * de driver fra hinanden.
 *
 * HVORFOR DER IKKE ER ÉN DELT PAKKE: repoerne er særskilte, med hver sit
 * Vercel-projekt. Uden et pakkeregister eller et monorepo kan kildekode ikke
 * deles, og psilyou.coms udgave er desuden ikke længere en kopi af et
 * bibliotek — den er vokset til at være appens egen infrastruktur (brugerskema,
 * mailskabeloner, auth-ruter, fem importører). Derfor er målet her ikke én
 * pakke, men ÉN AFTALE og så lidt kode som muligt at drive fra: filerne er
 * skrællet ned til det, der faktisk bruges.
 *
 * Hvad der blev fjernet 2026-12-03, fordi intet importerede det: `verifyToken`
 * (hvert repo verificerer i sin egen middleware), `hashPassword` og
 * `comparePassword` (og dermed bcrypt-afhængigheden) samt express-typerne.
 *
 * NØGLEN LÆSES FØRST NÅR DEN BRUGES, og der er ingen faldback. Her stod før
 * `process.env.JWT_SECRET || 'your-secret-key-change-in-production'` i pdf:
 * manglede variablen, blev tokens signeret med en streng fra kildekoden, og
 * intet sagde fra. i18n kastede i stedet ved import — men denne kodebase
 * udstiller også oversættelserne, som ALLE sitene læser, så et kast ved import
 * ville tage dem ned, fordi en variabel til admin-login manglede. Udstedelsen
 * fejler i stedet hårdt og alene.
 */
import jwt from 'jsonwebtoken';

/** Felterne skal være de samme på tværs af tjenesterne, ellers kan de ikke læse hinandens tokens. */
export interface AuthenticatedUser {
  id: number;
  user_email: string;
  first_name: string;
  last_name: string;
  sub_type: number;
}

export function generateToken(user: AuthenticatedUser): string {
  const JWT_SECRET = process.env.JWT_SECRET;
  if (!JWT_SECRET) {
    // Udsted ALDRIG et token, der ikke kan signeres ordentligt.
    throw new Error('JWT_SECRET mangler — kan ikke udstede token');
  }
  return jwt.sign(
    {
      id: user.id,
      user_email: user.user_email,
      first_name: user.first_name,
      last_name: user.last_name,
      sub_type: user.sub_type,
    },
    JWT_SECRET,
    { expiresIn: '7d' },
  );
}
