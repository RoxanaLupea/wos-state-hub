import { sendBugMessage, sendBugReport, setBugStatus, type BugMessageRow, type BugReportRow, type BugStatus } from '../data/bug-reports.ts';

// Bug reports: a button in the top bar of every page, always in sight (her, 25 Dec 21:10: "it has to be visible. Not
// hidden in the menu"). It opens the reports as tickets: a new report (the page it is sent from and one box), the
// reports as cards with their status, and each report's thread, where the admins ask for details and the sender
// answers (21:14: "a ticket system ... so a thread"). A sender has their own reports; admins have everyone's and set
// the status.
const escapeForPage = (text: string): string => text.replace(/[&<>"']/g, mark => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[mark] ?? mark));
const CLOSE = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const BACK = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>';
const STATUS_WORDS: Record<BugStatus, string> = { new: 'New', progress: 'In progress', fixed: 'Fixed' };
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const whenText = (stamp: string): string => { const time = new Date(stamp); return Number.isFinite(time.getTime())
  ? `${time.getUTCDate()} ${MONTHS[time.getUTCMonth()]} ${String(time.getUTCHours()).padStart(2, '0')}:${String(time.getUTCMinutes()).padStart(2, '0')} UTC` : ''; };

export interface BugData { reports: BugReportRow[]; messages: BugMessageRow[]; admin: boolean }
const state = { open: false, view: 'list' as 'list' | 'new' | 'thread', id: 0, words: '', reply: '', shows: 'open' as 'open' | 'fixed', busy: false, failed: '', sent: false, page: '' };
let listening = false;

// Whose turn it is: a report waits on the admins while it is new and unanswered or its last word is the sender's, and
// on the sender when its last word is an admin's.
const threadOf = (data: BugData, id: number) => data.messages.filter(one => one.report_id === id).sort((x, y) => String(x.created_at).localeCompare(String(y.created_at)));
const waitsOnAdmin = (data: BugData, report: BugReportRow): boolean => { if (report.status === 'fixed') return false;
  const last = threadOf(data, report.id).pop(); return last ? !last.from_admin : true; };
// For the top bar's mark on the button: reports waiting on the admins (admins), or answered by them (the sender).
export function bugReportsWaiting(data: BugData): number {
  return data.reports.filter(report => data.admin ? waitsOnAdmin(data, report) : report.status !== 'fixed' && !!threadOf(data, report.id).pop()?.from_admin).length;
}

const pill = (status: BugStatus) => { const known = STATUS_WORDS[status] ? status : 'new'; return `<em class="bug-pill ${known}">${STATUS_WORDS[known]}</em>`; };
const head = (title: string, back: boolean) => `<div class="sp-pop-head">${back ? `<button type="button" class="bug-back" data-bug="list" aria-label="Back">${BACK}</button>` : ''}<b>${title}</b>` +
  `<button type="button" class="sp-pop-x" data-bug="close" aria-label="Close">${CLOSE}</button></div>`;
const failedLine = () => state.failed ? `<p class="bug-line failed">Not sent: ${escapeForPage(state.failed)}</p>` : '';

function newView(data: BugData): string {
  return head('Report a bug', data.reports.length > 0) +
    (state.sent ? `<p class="bug-line sent">Sent. Thank you.</p>`
      : `<p class="bug-line">Page: <b>${escapeForPage(state.page)}</b></p>` +
        `<label class="sp-pop-field sp-pop-words"><textarea class="sp-box-in" rows="5" maxlength="2000" placeholder="What is not working? What did you do, and what happened?" aria-label="What is not working" data-bug-words>${escapeForPage(state.words)}</textarea></label>` +
        failedLine() +
        `<div class="sp-pop-acts"><button type="button" class="sp-pop-no" data-bug="${data.reports.length ? 'list' : 'close'}">Cancel</button>` +
        `<button type="button" class="sp-pop-yes" data-bug="send"${state.busy ? ' disabled' : ''}>${state.busy ? 'Sending' : 'Send'}</button></div>`);
}
function listView(data: BugData): string {
  const open = data.reports.filter(one => one.status !== 'fixed'), fixed = data.reports.filter(one => one.status === 'fixed');
  const shown = (state.shows === 'fixed' ? fixed : open).slice().sort((x, y) => String(y.updated_at).localeCompare(String(x.updated_at)));
  const tab = (key: 'open' | 'fixed', words: string, count: number) => `<button type="button" role="tab" class="sp-tab${state.shows === key ? ' on' : ''}" aria-selected="${state.shows === key}" data-bug="shows|${key}">${words}${count ? `<i>${count}</i>` : ''}</button>`;
  const card = (report: BugReportRow) => { const thread = threadOf(data, report.id), last = thread[thread.length - 1];
    const mine = data.admin ? waitsOnAdmin(data, report) : report.status !== 'fixed' && !!last?.from_admin;
    return `<button type="button" class="bug-card${mine ? ' waits' : ''}" data-bug="thread|${report.id}">` +
      `<span class="bug-card-top">${pill(report.status)}<b>${data.admin ? escapeForPage(report.player_name || 'Someone') + ' · ' : ''}${escapeForPage(report.page)}</b>${mine ? '<i class="bug-dot" aria-label="Waiting for you"></i>' : ''}</span>` +
      `<span class="bug-card-words">${escapeForPage(report.words)}</span>` +
      `<span class="bug-card-foot"><small>${whenText(report.created_at)}</small><small>${thread.length ? `${thread.length} ${thread.length === 1 ? 'message' : 'messages'}` : ''}</small></span></button>`; };
  return head(data.admin ? 'Bug reports' : 'Your bug reports', false) +
    `<div class="bug-bar"><div class="sp-tabs" role="tablist">${tab('open', 'Open', open.length)}${tab('fixed', 'Fixed', fixed.length)}</div>` +
    `<button type="button" class="sp-btn bug-new" data-bug="new">+ New report</button></div>` +
    `<div class="bug-cards">${shown.length ? shown.map(card).join('') : `<p class="bug-line none">${state.shows === 'fixed' ? 'Nothing fixed yet.' : 'Nothing open.'}</p>`}</div>`;
}
function threadView(data: BugData, report: BugReportRow): string {
  const bubble = (fromAdmin: boolean, name: string, words: string, stamp: string) =>
    `<div class="bug-say${fromAdmin ? ' admin' : ''}"><small>${escapeForPage(name)} · ${whenText(stamp)}</small><p>${escapeForPage(words)}</p></div>`;
  const status = data.admin
    ? `<span class="bug-status">${(Object.keys(STATUS_WORDS) as BugStatus[]).map(key => `<button type="button" class="bug-pick ${key}${(report.status || 'new') === key ? ' on' : ''}" data-bug="status|${key}">${STATUS_WORDS[key]}</button>`).join('')}</span>`
    : pill(report.status);
  return head(`Report #${report.id}`, true) +
    `<div class="bug-about">${status}<span><b>${escapeForPage(report.page)}</b>${data.admin ? `<small>${escapeForPage(report.player_name || 'Someone')}${report.screen ? ' · ' + escapeForPage(report.screen) : ''}${report.address ? ' · ' + escapeForPage(report.address) : ''}</small>` : ''}</span></div>` +
    `<div class="bug-thread">${bubble(false, report.player_name || 'You', report.words, report.created_at)}${threadOf(data, report.id).map(one => bubble(one.from_admin, one.author_name || (one.from_admin ? 'Admin' : 'You'), one.words, one.created_at)).join('')}</div>` +
    `<label class="sp-pop-field sp-pop-words"><textarea class="sp-box-in" rows="2" maxlength="2000" placeholder="${data.admin ? 'Ask for details, or say what you found' : 'Answer here'}" aria-label="Your message" data-bug-reply>${escapeForPage(state.reply)}</textarea></label>` +
    failedLine() +
    `<div class="sp-pop-acts"><button type="button" class="sp-pop-yes" data-bug="say"${state.busy ? ' disabled' : ''}>${state.busy ? 'Sending' : 'Send'}</button></div>`;
}
export function bugReportPop(data: BugData): string {
  if (!state.open) return '';
  const report = state.view === 'thread' ? data.reports.find(one => one.id === state.id) : undefined;
  const view = report ? threadView(data, report) : state.view === 'new' || !data.reports.length ? newView(data) : listView(data);
  return `<div class="sp-pop" data-bug="close"><div class="sp-pop-card sp-pop-bug" data-bug="stay">${view}</div></div>`;
}

// A press on anything of the reports': true when the page has to be drawn again. where: the page open now, in words;
// who: the person's name and game account; data: the reports as they are now; reread: reads them again, then draws.
export function bugReportClick(target: HTMLElement, where: () => string, who: () => { name: string; player: string }, data: () => BugData, reread: () => void): boolean {
  if (!listening) { listening = true;
    document.addEventListener('input', event => { const box = event.target as HTMLTextAreaElement;
      if (box?.dataset?.bugWords !== undefined) state.words = box.value; else if (box?.dataset?.bugReply !== undefined) state.reply = box.value; }); }
  const what = target.closest<HTMLElement>('[data-bug]')?.dataset.bug;
  if (!what || what === 'stay') return false;
  const [verb, value] = what.split('|');
  const focus = (mark: string) => window.setTimeout(() => document.querySelector<HTMLTextAreaElement>(mark)?.focus(), 0);
  const failed = (problem: unknown) => { state.failed = problem instanceof Error ? problem.message : String(problem); };
  state.failed = '';
  if (verb === 'open') { const now = data(); state.open = true; state.sent = false; state.page = where();
    state.view = now.reports.length ? 'list' : 'new'; if (state.view === 'new') focus('[data-bug-words]'); reread(); }
  else if (verb === 'close') { state.open = false; state.sent = false; }
  else if (verb === 'list') { state.view = 'list'; state.sent = false; }
  else if (verb === 'new') { state.view = 'new'; state.sent = false; state.page = where(); focus('[data-bug-words]'); }
  else if (verb === 'shows') state.shows = value === 'fixed' ? 'fixed' : 'open';
  else if (verb === 'thread') { state.open = true; state.view = 'thread'; state.id = Number(value); state.reply = ''; reread(); }
  else if (verb === 'send') {
    const words = state.words.trim();
    if (!words || state.busy) { focus('[data-bug-words]'); return false; }
    state.busy = true;
    const from = who();
    void sendBugReport({ words, page: state.page, address: location.pathname + location.hash, screen: `${window.innerWidth} x ${window.innerHeight}`, player_id: from.player || null, player_name: from.name })
      .then(() => { state.sent = true; state.words = ''; window.setTimeout(() => { if (state.sent) { state.sent = false; state.view = 'list'; state.shows = 'open'; reread(); } }, 1400); })
      .catch(failed).finally(() => { state.busy = false; reread(); });
  }
  else if (verb === 'say') {
    const now = data(), report = now.reports.find(one => one.id === state.id), words = state.reply.trim();
    if (!report || !words || state.busy) { focus('[data-bug-reply]'); return false; }
    state.busy = true;
    void sendBugMessage(report, words, now.admin, who().name).then(() => { state.reply = ''; }).catch(failed).finally(() => { state.busy = false; reread(); });
  }
  else if (verb === 'status') {
    const now = data(), report = now.reports.find(one => one.id === state.id);
    if (!report || !now.admin || report.status === value) return false;
    void setBugStatus(report, value as BugStatus).catch(failed).finally(reread);
    report.status = value as BugStatus;
  }
  else return false;
  return true;
}
