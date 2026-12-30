// Signing in, and who the signed-in person is: their login and their roles. Their game
// accounts (main, alts, farms) are in game_accounts, and everything the game says about
// them in the game data.
//
// Sign-in is through Discord, Google or a password (password-login.ts). Guests keep browsing without signing in.
import { database, useSandbox } from './database.ts';

export type SignInProvider = 'discord' | 'google';

export interface SignedInPerson {
  userId: string;
  // The name the login gives (Discord or Google), used until a game account is added.
  loginName: string;
  // Roles such as 'owner', 'admin' or 'r4'; a role tied to one alliance carries it.
  roles: { role: string; allianceId: string | null }[];
  // The choices kept with the login (preferences.ts, login_preferences), null when none
  // are kept yet.
  preferences: unknown;
  // A player of this state: a linked game account in the state, or an admin (is_state_member in the database).
  isStateMember: boolean;
  // The trial admin (Roxanne, 12 Dec 14:56): sees all she sees, saves nothing (trial-sandbox.ts).
  isTrialAdmin?: boolean;
  // How they can sign in: 'email' (the password), 'discord', 'google'.
  signInWays?: string[];
}

// Who is signed in on this browser, or null for a guest. The login's own row (time zone,
// language) is made the first time, so their game accounts and picks can hang off it.
export async function signedInPerson(): Promise<SignedInPerson | null> {
  const { data } = await database().auth.getSession();
  const user = data.session?.user;
  if (!user) return null;
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const loginName = String(meta.full_name ?? meta.name ?? meta.user_name ?? user.email ?? '');

  const [, rolesResult, keptResult, memberResult, trialResult] = await Promise.all([
    database().from('accounts').upsert({ id: user.id }, { onConflict: 'id', ignoreDuplicates: true }),
    database().from('account_roles').select('role, alliance_id').eq('account_id', user.id),
    database().from('login_preferences').select('preferences').eq('account_id', user.id).maybeSingle(),
    database().rpc('is_state_member'),
    database().rpc('is_trial_admin')
  ]);
  const isTrialAdmin = trialResult.data === true;
  // From here on his changes stay in this browser.
  if (isTrialAdmin) useSandbox(user.id);
  return {
    userId: user.id,
    loginName,
    preferences: (keptResult.data as { preferences?: unknown } | null)?.preferences ?? null,
    isStateMember: memberResult.data === true,
    isTrialAdmin,
    signInWays: isTrialAdmin ? [] : (user.app_metadata?.providers as string[] | undefined) ?? [],
    roles: ((rolesResult.data ?? []) as Record<string, unknown>[]).map(one => ({
      role: String(one.role),
      allianceId: one.alliance_id ? String(one.alliance_id) : null
    }))
  };
}

// Whether the signed-in person is a player of this state now: asked again once their linked account has been read.
export async function isStateMemberNow(): Promise<boolean> {
  const { data } = await database().rpc('is_state_member');
  return data === true;
}

// Seen as a guest: not signed in, or signed in without a linked account in this state (Roxanne, 7 Dec: "if they
// do login but don't have an account linked it should say they need to link their 1458 account, until then they're
// treated as guests").
export function seesAsGuest(person: SignedInPerson | null): boolean {
  return !person || !person.isStateMember;
}

// Sends the browser to Discord or Google; it comes back to this same page signed in.
export async function signInWith(provider: SignInProvider): Promise<void> {
  const { error } = await database().auth.signInWithOAuth({
    provider,
    options: { redirectTo: window.location.origin + window.location.pathname }
  });
  if (error) throw new Error('Could not start signing in: ' + error.message);
}

// Adds Discord or Google to the account signed in now; the browser comes back here with it connected, or with why not
// (connect-login.ts).
export async function connectWith(provider: SignInProvider): Promise<void> {
  const { error } = await database().auth.linkIdentity({
    provider,
    options: { redirectTo: window.location.origin + window.location.pathname }
  });
  if (error) throw error;
}

export async function signOut(): Promise<void> {
  await database().auth.signOut();
}

// What the person may do. The owner sets event dates and repeats; admins can edit
// anything; an alliance manager (the alliance's R4s and R5s) sets their own alliance's
// times; state managers do the state's planning except battles, such as the forts;
// battle managers plan the battles.
export function isOwner(person: SignedInPerson | null): boolean {
  return Boolean(person?.isTrialAdmin || person?.roles.some(one => one.role === 'owner'));
}

// Map keepers lock and unlock what all maps share on the Hive map (her, 18 Dec 00:46: her and Tif, more as she adds
// them): the owner and the map_keeper role (supabase/map-locks.sql).
export function isMapKeeper(person: SignedInPerson | null): boolean {
  return isOwner(person) || Boolean(person?.roles.some(one => one.role === 'map_keeper'));
}

export function isAdmin(person: SignedInPerson | null): boolean {
  return Boolean(person?.isTrialAdmin || person?.roles.some(one => one.role === 'owner' || one.role === 'admin'));
}

export function leadsAlliance(person: SignedInPerson | null, allianceId: string): boolean {
  return isAdmin(person) || Boolean(person?.roles.some(one =>
    one.role === 'alliance_manager' && one.allianceId === allianceId));
}

export function managesState(person: SignedInPerson | null): boolean {
  // State managers and battle planners have the same rights for now (her, 12 Dec: "they should be able to edit what we
  // have"; she divides them later). The database's manages_state() and manages_battles() check the same.
  return isAdmin(person) || Boolean(person?.roles.some(one => one.role === 'state_manager' || one.role === 'battle_manager'));
}

// Who may open every event, not only the current one: admins (the owner among them) and R4s (Roxanne, 10 Dec: "I want
// admins, myself and r4s to have access to all events, tal, tyrant, svs").
export function switchesEvents(person: SignedInPerson | null): boolean {
  return isAdmin(person) || Boolean(person?.roles.some(one => one.role === 'alliance_manager'));
}

// Who plans the forts, every fort and the Season drafts: state managers, admins and R4s (Roxanne, 10 Dec: "they get
// to edit, in the same way everyone else does"). The database checks the same with plans_forts().
export function plansForts(person: SignedInPerson | null): boolean {
  return managesState(person) || Boolean(person?.roles.some(one => one.role === 'alliance_manager'));
}

// Who runs the SvS Preparation lists, all of it: Confirm and Reject, Add appointment, the buff settings, copying an ID
// and Export. Admins and every R4 of the state, whatever the alliance, with the state and battle managers (Roxanne,
// 27 Dec 18:00: "All our R4s should be able to see that from all alliances"; 18:01: "all are for the R4s"). The same
// people who plan the forts. The database checks the same with manages_preparation().
export function managesPreparation(person: SignedInPerson | null): boolean {
  return plansForts(person);
}

// The Admin tab's Compare page: admins, every R4 (Roxanne, 30 Dec 10:58: "Make the compare available for all r4s too"), and
// those given the right to it alone (Tif, 29 Nov: "let Tif see it", "Just this"). The database checks the same with
// compares_states().
export function comparesStates(person: SignedInPerson | null): boolean {
  return isAdmin(person) || Boolean(person?.roles.some(one => one.role === 'state_comparer' || one.role === 'alliance_manager'));
}

export function managesBattles(person: SignedInPerson | null): boolean {
  // State managers and battle planners have the same rights for now (her, 12 Dec: "they should be able to edit what we
  // have"; she divides them later). The database's manages_state() and manages_battles() check the same.
  return isAdmin(person) || Boolean(person?.roles.some(one => one.role === 'state_manager' || one.role === 'battle_manager'));
}

// Who may save an answer for a player who answered in the game (her, 15 Dec 03:02): battle planners, state managers and
// admins for any player; R4s and R5s for their own alliance's players. The database checks the same with
// answers_for_player().
export function answersForPlayers(person: SignedInPerson | null): boolean {
  return managesBattles(person) || Boolean(person?.roles.some(one => one.role === 'alliance_manager'));
}

export function answersForPlayerOf(person: SignedInPerson | null, allianceId: string | null): boolean {
  return managesBattles(person) || (allianceId !== null && leadsAlliance(person, allianceId));
}
