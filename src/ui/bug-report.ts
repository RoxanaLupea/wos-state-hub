import { sendBugReport } from '../data/bug-reports.ts';

// Report a bug: a button in the top bar of every page, always in sight (her, 25 Dec 21:10: "it has to be visible. Not
// hidden in the menu"). A pop-up with the page it was opened on and one box for what is
// not working; Send puts it in the owner's inbox.
const escapeForPage = (text: string): string => text.replace(/[&<>"']/g, mark => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[mark] ?? mark));
const CLOSE = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const report = { open: false, words: '', page: '', state: '' as '' | 'sending' | 'sent' | 'failed', failed: '' };
let listening = false;

export function bugReportPop(): string {
  if (!report.open) return '';
  const sent = report.state === 'sent';
  return `<div class="sp-pop" data-bug="close"><div class="sp-pop-card sp-pop-bug" data-bug="stay"><div class="sp-pop-head"><b>Report a bug</b>` +
    `<button type="button" class="sp-pop-x" data-bug="close" aria-label="Close">${CLOSE}</button></div>` +
    (sent ? `<p class="sp-bug-line sent">Sent. Thank you.</p>`
      : `<p class="sp-bug-line">Page: <b>${escapeForPage(report.page)}</b></p>` +
        `<label class="sp-pop-field sp-pop-words"><textarea class="sp-box-in" rows="5" maxlength="2000" placeholder="What is not working? What did you do, and what happened?" aria-label="What is not working" data-bug-words>${escapeForPage(report.words)}</textarea></label>` +
        (report.state === 'failed' ? `<p class="sp-bug-line failed">Not sent: ${escapeForPage(report.failed)}</p>` : '') +
        `<div class="sp-pop-acts"><button type="button" class="sp-pop-no" data-bug="close">Cancel</button>` +
        `<button type="button" class="sp-pop-yes" data-bug="send"${report.state === 'sending' ? ' disabled' : ''}>${report.state === 'sending' ? 'Sending' : 'Send'}</button></div>`) +
    `</div></div>`;
}

// A press on anything of the report's: true when the page has to be drawn again. where: the page open now, in words;
// who: the sender's name; redraw: draws the page again once the report is sent or has failed.
export function bugReportClick(target: HTMLElement, where: () => string, who: () => string, redraw: () => void): boolean {
  if (!listening) { listening = true;
    document.addEventListener('input', event => { const box = event.target as HTMLTextAreaElement; if (box?.dataset?.bugWords !== undefined) report.words = box.value; }); }
  const what = target.closest<HTMLElement>('[data-bug]')?.dataset.bug;
  if (!what || what === 'stay') return false;
  if (what === 'open') { report.open = true; report.state = ''; report.failed = ''; report.page = where();
    window.setTimeout(() => document.querySelector<HTMLTextAreaElement>('[data-bug-words]')?.focus(), 0); }
  else if (what === 'close') { report.open = false; if (report.state === 'sent') report.words = ''; report.state = ''; }
  else if (what === 'send') {
    const words = report.words.trim();
    if (!words || report.state === 'sending') { document.querySelector<HTMLTextAreaElement>('[data-bug-words]')?.focus(); return false; }
    report.state = 'sending';
    void sendBugReport({ words, page: report.page, address: location.pathname + location.hash, name: who(), screen: `${window.innerWidth} x ${window.innerHeight}` })
      .then(() => { report.state = 'sent'; report.words = ''; window.setTimeout(() => { if (report.state === 'sent') { report.open = false; report.state = ''; redraw(); } }, 1600); })
      .catch((problem: unknown) => { report.state = 'failed'; report.failed = problem instanceof Error ? problem.message : String(problem); })
      .finally(redraw);
  }
  return true;
}
