// Joining a person's two logins (supabase/join-logins.sql): the second login makes a secret, the account with the player
// confirms it. The secret and the names shown in the prompt stay in this browser tab only, for 30 minutes at most.
import { database } from './database.ts';
import type { SignInProvider } from './auth.ts';

export type LoginWay = SignInProvider | 'email';
// One login as the person knows it: the Discord username, the Google address.
export interface KnownLogin { way: LoginWay; name: string }
interface Session { access_token: string; refresh_token: string }
// 'second': gone to sign in with the second login, home is the account to come back to.
// 'confirm': the second login's secret is here, the account with the player says yes or no.
type Joining =
  | { step: 'second'; way: SignInProvider; homeId: string; home: Session; at: number }
  | { step: 'confirm'; secret: string; secondId: string; second: KnownLogin[]; at: number };

const KEY = 'state-hub:joining';
const LASTS = 30 * 60 * 1000;

export function keptJoining(): Joining | null {
  try {
    const kept = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as Joining | null;
    if (kept && Date.now() - kept.at < LASTS) return kept;
    sessionStorage.removeItem(KEY);
  } catch { /* storage off: logins are joined by an admin, as before */ }
  return null;
}
export function forgetJoining(): void { try { sessionStorage.removeItem(KEY); } catch { /* storage off */ } }
const keep = (joining: Joining) => sessionStorage.setItem(KEY, JSON.stringify(joining));

async function session() { return (await database().auth.getSession()).data.session; }

async function rpc<T>(name: string, fields: Record<string, unknown> = {}): Promise<T> {
  const { data, error } = await database().rpc(name, fields);
  if (error) throw new Error('It didn\u2019t work. Try again.');
  return data as T;
}

// The logins of whoever is signed in now.
export async function myLogins(): Promise<KnownLogin[]> {
  const { data } = await database().auth.getUser();
  return (data.user?.identities ?? []).map(one => {
    const said = (one.identity_data ?? {}) as Record<string, unknown>;
    const way = one.provider as LoginWay;
    const name = way === 'google' ? said.email ?? said.full_name : way === 'email' ? 'In-game ID and password' : said.full_name ?? said.name;
    return { way, name: String(name ?? '') };
  });
}

// Before going to sign in with a login that has its own account: where to come back to.
export async function rememberHome(way: SignInProvider): Promise<void> {
  const home = await session();
  if (!home) throw new Error('Not signed in');
  keep({ step: 'second', way, homeId: home.user.id, at: Date.now(), home: { access_token: home.access_token, refresh_token: home.refresh_token } });
}

// Offers the login signed in now, to be confirmed from the account with the player.
export async function offerThisLogin(): Promise<void> { keep(await offered()); }
async function offered(): Promise<Joining> {
  const second = await session();
  if (!second) throw new Error('Not signed in');
  const logins = await myLogins();
  return { step: 'confirm', secret: await rpc<string>('offer_login'), secondId: second.user.id, second: logins, at: Date.now() };
}

// Back from signing in with the second login: it is offered, and the first account is open again. Answers what to say
// when it cannot be joined, '' when there is nothing to say.
export async function settleJoining(): Promise<'' | 'has-player' | 'failed'> {
  const kept = keptJoining();
  if (!kept) return '';
  const now = await session();
  if (kept.step === 'confirm') {
    // Came back without signing in to the other account.
    if (now?.user.id === kept.secondId) forgetJoining();
    return '';
  }
  if (now?.user.id === kept.homeId) { forgetJoining(); return ''; }
  let said: '' | 'has-player' | 'failed' = '';
  let offer: Joining | null = null;
  forgetJoining();
  try {
    if (now) {
      const { count, error } = await database().from('game_accounts').select('id', { count: 'exact', head: true }).eq('owner_id', now.user.id);
      if (error) throw error;
      if (count) said = 'has-player'; else offer = await offered();
    }
  } catch { said = 'failed'; }
  const { error } = await database().auth.setSession(kept.home);
  if (error) return 'failed';
  // Kept only now, so the prompt is never asked of the second login.
  if (offer) keep(offer);
  return said;
}

// Yes: the second login opens this account from now on, and its empty account is gone.
export async function joinLogin(secret: string): Promise<'joined' | 'late' | 'has-player' | 'has-one' | 'same' | 'failed'> {
  const answer = await rpc<'joined' | 'late' | 'has-player' | 'has-one' | 'same' | 'failed'>('join_login', { secret });
  // The kept session still lists the old ways to sign in.
  if (answer === 'joined') await database().auth.refreshSession();
  return answer;
}

// How the account that has this ID signs in; empty when it cannot be told.
export async function loginWaysOf(id: string): Promise<LoginWay[]> {
  return await rpc<LoginWay[] | null>('login_ways_of', { player: id }).catch(() => null) ?? [];
}

// To the sign-in page, for an account that has a password.
export async function toPassword(): Promise<void> {
  await database().auth.signOut({ scope: 'local' });
}
