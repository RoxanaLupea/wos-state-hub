// Signing in with an in-game ID or a username and a password (Roxanne, 26 Dec 2026): what the page asks of the server
// function supabase/functions/password-login, and its answers turned into sentences.
import { database } from './database.ts';

export interface LoginSession { access_token: string; refresh_token: string }
export interface FoundPlayer { name: string; avatar: string | null; state: number | null; alliance: string | null }

const SENTENCES: Record<string, string> = {
  id: 'Check the in-game ID: numbers only.',
  password: 'The password needs 8 characters or more.',
  username: 'A username has 3 to 20 letters and numbers, not only numbers.',
  'no-player': 'The game has no player with this ID.',
  'taken-id': 'This ID already has an account. Sign in, or press Forgot password?',
  'taken-username': 'This username is taken.',
  wrong: 'Wrong ID, username or password.',
  'wrong-code': 'This code doesn\u2019t work. Check it and try again.',
  'other-way': 'This ID signs in with Discord or Google.',
  'not-here': 'This ID has no account yet. Sign up.',
  'not-main': 'Use the ID of your main.',
  wait: 'Too many tries. Wait an hour.',
  free: 'This ID is free. Add it.',
  mine: 'This ID is already yours.',
  closed: 'This request is already closed.',
  'not-admin': 'Only admins can do this.'
};

async function ask<T>(action: string, fields: Record<string, unknown>): Promise<T> {
  const { data, error } = await database().functions.invoke('password-login', { body: { action, ...fields } });
  const problem = error ? 'failed' : (data as { problem?: string }).problem;
  if (problem) throw new Error(SENTENCES[problem] ?? 'It didn\u2019t work. Try again.');
  return data as T;
}

export const lookUpPlayer = (id: string) => ask<{ player: FoundPlayer }>('look', { id }).then(answer => answer.player);
export const signUp = (id: string, password: string, username: string) =>
  ask<{ session: LoginSession | null; code: string }>('signUp', { id, password, username });
export const signInWithPassword = (name: string, password: string) =>
  ask<{ session: LoginSession }>('signIn', { name, password }).then(answer => answer.session);
export const setPassword = (name: string, code: string, password: string) =>
  ask<{ session: LoginSession | null; code: string }>('setPassword', { name, code, password });
export const askAdmin = (id: string) => ask<unknown>('askAdmin', { id });
export const askLink = (id: string) => ask<unknown>('askLink', { id });
export const useLink = (id: string, code: string) => ask<unknown>('useLink', { id, code });
export const makeHelpCode = (request: number) => ask<{ code: string; player: string }>('helpCode', { request });

// Keeps the session in this browser, as Discord's and Google's are kept.
export async function keepSession(session: LoginSession): Promise<void> {
  const { error } = await database().auth.setSession(session);
  if (error) throw new Error('It didn\u2019t work. Try again.');
}
