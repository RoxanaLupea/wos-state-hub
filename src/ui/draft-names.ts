// The one rule for a new draft's name, everywhere on the site (her, 12 Dec: "Whenever we have a draft ... draft 1, draft 2,
// draft 3 standard. Every fucking where"; "Doesn't have to have my name"): the first "Draft N" its drafts do not have yet.
// Every draft can be renamed, typed in place while editing (notes/standards/editing.md).
export function nextDraftName(takenNames: string[]): string {
  const taken = new Set(takenNames);
  let number = 1;
  while (taken.has(`Draft ${number}`)) number += 1;
  return `Draft ${number}`;
}
