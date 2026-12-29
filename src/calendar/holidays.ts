// The yearly rule of a special event (Roxanne, 2 Dec: "I want the rule exactly like we have foundry every 2 weeks").
// A schedule's yearly_rule is "on:<holiday>" (the event starts that day: Anniversary on 6 March, Lantern of Blessings
// on the first day of Ramadan) or "tuesday-before:<holiday>" (the event starts on the last Tuesday before the holiday;
// on the holiday itself when it is a Tuesday). The rule and where it comes from: notes/standards/game-data.md.

// Holidays on the same day every year: month and day.
const FIXED_HOLIDAYS: Record<string, [number, number]> = {
  valentines: [2, 14],
  anniversary: [3, 6],
  halloween: [10, 31],
  christmas: [12, 25],
  'new-years-eve': [12, 31]
};

// Holidays that follow the moon, so they are listed. Lunar New Year: chinesenewyear.net and studycli.org;
// Mid-Autumn Festival: chinatravel.com and travelchinaguide.com; first day of Ramadan: calendardate.com (its 2026 date,
// 18 Feb, is the day Lantern of Blessings started). Searched 2 Dec 2026; add the next years before these run out.
const LISTED_HOLIDAYS: Record<string, string[]> = {
  'lunar-new-year': ['2025-01-29', '2026-02-17', '2027-02-06', '2028-01-26', '2029-02-13', '2030-02-03', '2031-01-23'],
  'mid-autumn': ['2025-10-06', '2026-09-25', '2027-09-15', '2028-10-03', '2029-09-22', '2030-09-12', '2031-10-01'],
  ramadan: ['2025-03-01', '2026-02-18', '2027-02-08', '2028-01-27', '2029-01-15', '2030-01-06']
};

function dateText(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

// Easter Sunday (Western), by the Anonymous Gregorian algorithm.
function easterDate(year: number): string {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return dateText(year, month, day);
}

// US Thanksgiving: the fourth Thursday of November (Harvests and Feasts).
function thanksgivingDate(year: number): string {
  const firstWeekday = new Date(Date.UTC(year, 10, 1)).getUTCDay();
  const firstThursday = 1 + ((4 - firstWeekday + 7) % 7);
  return dateText(year, 11, firstThursday + 21);
}

// Every date of a holiday in the years asked for.
function holidayDates(holiday: string, fromYear: number, toYear: number): string[] {
  const dates: string[] = [];
  if (LISTED_HOLIDAYS[holiday]) {
    return LISTED_HOLIDAYS[holiday].filter(date => {
      const year = Number(date.slice(0, 4));
      return year >= fromYear && year <= toYear;
    });
  }
  for (let year = fromYear; year <= toYear; year++) {
    if (FIXED_HOLIDAYS[holiday]) dates.push(dateText(year, ...FIXED_HOLIDAYS[holiday]));
    else if (holiday === 'easter') dates.push(easterDate(year));
    else if (holiday === 'thanksgiving') dates.push(thanksgivingDate(year));
  }
  return dates;
}

// The start dates a yearly rule gives in the years asked for, as YYYY-MM-DD.
export function yearlyStarts(rule: string, fromYear: number, toYear: number): string[] {
  const [kind, holiday] = rule.split(':');
  if (!holiday || (kind !== 'on' && kind !== 'tuesday-before')) return [];
  return holidayDates(holiday, fromYear, toYear).map(date => {
    if (kind === 'on') return date;
    const day = new Date(date + 'T00:00:00Z');
    const back = (day.getUTCDay() - 2 + 7) % 7;
    day.setUTCDate(day.getUTCDate() - back);
    return day.toISOString().slice(0, 10);
  });
}

// The rules an admin can pick in a schedule's form, with their words.
export const YEARLY_RULES: [string, string][] = [
  ['on:anniversary', 'On 6 March (Anniversary)'],
  ['on:ramadan', 'On the first day of Ramadan'],
  ['tuesday-before:lunar-new-year', 'Tuesday before Lunar New Year'],
  ['tuesday-before:valentines', "Tuesday before Valentine's Day"],
  ['tuesday-before:easter', 'Tuesday before Easter'],
  ['tuesday-before:mid-autumn', 'Tuesday before the Mid-Autumn Festival'],
  ['tuesday-before:halloween', 'Tuesday before Halloween'],
  ['tuesday-before:thanksgiving', 'Tuesday before Thanksgiving'],
  ['tuesday-before:christmas', 'Tuesday before Christmas'],
  ['on:new-years-eve', 'On 31 December (New Year)']
];
