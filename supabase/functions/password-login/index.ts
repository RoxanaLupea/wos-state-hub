// Signing in with an in-game ID or a username and a password (Roxanne, 26 Dec 2026). Its tables and rules are in
// supabase/password-login.sql. The page sends { action, ... }; the answer is what was asked for, or { problem } with a
// short word the page turns into a sentence. Codes and passwords are never written to a log or kept readable.
import { createClient } from 'npm:@supabase/supabase-js@2';

const URL_OF_PROJECT = Deno.env.get('SUPABASE_URL')!;
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const PUBLIC_KEY = Deno.env.get('SUPABASE_ANON_KEY')!;
const withoutSession = { auth: { persistSession: false, autoRefreshToken: false } };
const admin = createClient(URL_OF_PROJECT, SERVICE_KEY, withoutSession);

// Wrong tries an hour: for one account (her number), and for one visitor on the rest.
const ACCOUNT_TRIES = 50, LOOK_UPS = 60, SIGN_UPS = 10, HELP_ASKS = 10;
const PASSWORD_LENGTH = { least: 8, most: 72 };

const HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Content-Type': 'application/json', 'Cache-Control': 'no-store'
};

class Problem extends Error {}

async function ask<T>(name: string, fields: Record<string, unknown>): Promise<T> {
  const { data, error } = await admin.rpc(name, fields);
  if (error) throw error;
  return data as T;
}

async function scrambled(text: string): Promise<string> {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bytes), one => one.toString(16).padStart(2, '0')).join('');
}

// A code: 12 letters and numbers, without those that look alike (0 O, 1 I L), written in fours.
const CODE_LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function newCode(): string {
  let code = '';
  while (code.length < 12) {
    const [one] = crypto.getRandomValues(new Uint8Array(1));
    if (one < CODE_LETTERS.length * 8) code += CODE_LETTERS[one % CODE_LETTERS.length];
  }
  return code.match(/.{4}/g)!.join('-');
}
const scrambledCode = (typed: string) => scrambled('code:' + typed.toUpperCase().replace(/[^A-Z0-9]/g, ''));

const textOf = (value: unknown) => typeof value === 'string' ? value.trim() : '';
function idOf(value: unknown): string {
  const id = textOf(value);
  if (!/^[1-9]\d{5,14}$/.test(id)) throw new Problem('id');
  return id;
}
function passwordOf(value: unknown): string {
  const password = typeof value === 'string' ? value : '';
  if (password.length < PASSWORD_LENGTH.least || new TextEncoder().encode(password).length > PASSWORD_LENGTH.most) throw new Problem('password');
  return password;
}
// A username is never only digits, so it cannot be taken for an ID.
function usernameOf(value: unknown): string {
  const username = textOf(value);
  if (username && (!/^[\p{L}\p{M}\p{N}_.-]{3,20}$/u.test(username) || /^\p{N}+$/u.test(username))) throw new Problem('username');
  return username;
}

async function countTry(about: string, most: number): Promise<number> {
  const made = await ask<number | null>('login_try', { try_about: about, most });
  if (made === null) throw new Problem('wait');
  return made;
}
async function countVisit(request: Request, what: string, most: number): Promise<void> {
  const address = (request.headers.get('x-forwarded-for') ?? '').split(',')[0].trim();
  await countTry(`visitor:${what}:${(await scrambled(SERVICE_KEY + address)).slice(0, 24)}`, most);
}

interface Login { account_id: string; sign_in_email: string }
async function loginOf(typed: string): Promise<Login | null> {
  return typed ? (await ask<Login[]>('login_find', { typed }))[0] ?? null : null;
}
async function sessionOf(email: string, password: string) {
  const { data, error } = await createClient(URL_OF_PROJECT, PUBLIC_KEY, withoutSession).auth.signInWithPassword({ email, password });
  if (error || !data.session) {
    if (error && error.code !== 'invalid_credentials') throw error;
    return null;
  }
  return { access_token: data.session.access_token, refresh_token: data.session.refresh_token };
}

async function signedInUser(request: Request): Promise<string> {
  const { data } = await admin.auth.getUser((request.headers.get('authorization') ?? '').replace(/^Bearer /i, ''));
  if (!data.user) throw new Problem('signed-out');
  return data.user.id;
}

type Fields = Record<string, unknown>;
const actions: Record<string, (fields: Fields, request: Request) => Promise<unknown>> = {
  // The name and picture of a typed ID, so the player sees it is the right account.
  async look(fields, request) {
    const id = idOf(fields.id);
    await countVisit(request, 'look', LOOK_UPS);
    const player = await ask<Record<string, unknown> | null>('login_look_up', { player_number: id });
    if (!player?.name) throw new Problem('no-player');
    return { player };
  },

  async signUp(fields, request) {
    const id = idOf(fields.id), password = passwordOf(fields.password), username = usernameOf(fields.username);
    await countVisit(request, 'sign-up', SIGN_UPS);
    const player = await ask<Record<string, unknown> | null>('login_look_up', { player_number: id });
    if (!player?.name) throw new Problem('no-player');
    if (await ask<string>('login_id_state', { player: id }) !== 'free') throw new Problem('taken-id');
    if (username && await loginOf(username)) throw new Problem('taken-username');
    const email = `${crypto.randomUUID()}@login.wos-state-hub.com`, code = newCode();
    const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { name: player.name } });
    if (error) throw error.code === 'weak_password' ? new Problem('password') : error;
    try {
      await ask('login_create', { new_account: data.user.id, player: id, chosen_username: username, made_email: email, code_hash: await scrambledCode(code) });
    } catch (problem) {
      await admin.auth.admin.deleteUser(data.user.id);
      // Two at once: the other one was first.
      if ((problem as { code?: string }).code === '23505') throw new Problem(username ? 'taken-username' : 'taken-id');
      throw problem;
    }
    return { session: await sessionOf(email, password), code };
  },

  async signIn(fields) {
    const typed = textOf(fields.name), password = typeof fields.password === 'string' ? fields.password : '';
    if (!typed || !password) throw new Problem('wrong');
    const login = await loginOf(typed);
    const tried = await countTry('account:' + (login?.account_id ?? (await scrambled(typed.toLowerCase())).slice(0, 24)), ACCOUNT_TRIES);
    const session = login ? await sessionOf(login.sign_in_email, password) : null;
    if (!session) {
      // An ID that signs in another way is told so, or its player would think the password is wrong.
      const state = /^\d+$/.test(typed) ? await ask<string>('login_id_state', { player: typed }) : 'free';
      throw new Problem(/discord|google/.test(state) ? 'other-way' : 'wrong');
    }
    await ask('login_try_was_right', { try_id: tried });
    return { session };
  },

  // A new password with a code: the recovery code, or the one an admin sent in the game.
  async setPassword(fields) {
    const typed = textOf(fields.name), password = passwordOf(fields.password), used = await scrambledCode(textOf(fields.code));
    const login = await loginOf(typed);
    const tried = await countTry('account:' + (login?.account_id ?? (await scrambled(typed.toLowerCase())).slice(0, 24)), ACCOUNT_TRIES);
    if (!login || !await ask<string | null>('login_code_opens', { owner: login.account_id, given_hash: used })) throw new Problem('wrong-code');
    const { error } = await admin.auth.admin.updateUserById(login.account_id, { password });
    if (error) throw error.code === 'weak_password' ? new Problem('password') : error;
    const code = newCode();
    if (!await ask<string | null>('login_code_used', { owner: login.account_id, given_hash: used, new_hash: await scrambledCode(code) })) throw new Problem('wrong-code');
    await ask('login_try_was_right', { try_id: tried });
    return { session: await sessionOf(login.sign_in_email, password), code };
  },

  async askAdmin(fields, request) {
    const id = idOf(fields.id);
    await countVisit(request, 'help', HELP_ASKS);
    const state = await ask<string>('login_id_state', { player: id });
    if (state === 'free') throw new Problem('not-here');
    if (state === 'not-main') throw new Problem('not-main');
    if (state !== 'password') throw new Problem('other-way');
    await ask('login_ask_admin', { player: id });
    return { asked: true };
  },

  // An admin makes the code he sends in the game's chat; it is shown to him once.
  async helpCode(fields, request) {
    const user = await signedInUser(request), code = newCode();
    const player = await ask<string | null>('login_help_code', { request: Number(fields.request), admin_account: user, new_hash: await scrambledCode(code) });
    if (!player) throw new Problem('closed');
    return { code, player };
  },

  // Someone signed in adds an ID that another login already has: an admin is asked to move it to him.
  async askLink(fields, request) {
    const id = idOf(fields.id), user = await signedInUser(request);
    await countTry('link:' + user, HELP_ASKS);
    const said = await ask<string>('login_ask_link', { asker: user, player: id });
    if (said !== 'asked') throw new Problem(said);
    return { asked: true };
  },

  // With the code from the game, every account of the old login moves to him (her: "they can steal their whole family").
  async useLink(fields, request) {
    const id = idOf(fields.id), user = await signedInUser(request);
    const tried = await countTry('account:' + user, ACCOUNT_TRIES);
    if (!await ask<boolean>('login_link_used', { asker: user, player: id, given_hash: await scrambledCode(textOf(fields.code)) })) throw new Problem('wrong-code');
    await ask('login_try_was_right', { try_id: tried });
    return { linked: true };
  }
};

Deno.serve(async request => {
  if (request.method === 'OPTIONS') return new Response(null, { headers: HEADERS });
  const answer = (body: unknown) => new Response(JSON.stringify(body), { headers: HEADERS });
  try {
    const fields = await request.json() as Fields;
    const name = textOf(fields.action);
    if (!Object.hasOwn(actions, name)) throw new Problem('unknown');
    return answer(await actions[name](fields, request));
  } catch (problem) {
    if (problem instanceof Problem) return answer({ problem: problem.message });
    const found = problem as { message?: string; code?: string };
    if (found.message === 'not-admin') return answer({ problem: 'not-admin' });
    console.error('password-login', found.code ?? '', found.message ?? '');
    return answer({ problem: 'failed' });
  }
});
