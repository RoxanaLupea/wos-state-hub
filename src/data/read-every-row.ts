// The database hands back at most this many rows for one request. Longer lists are read in pages.
export const ROWS_PER_READ = 1000;

export type RowsRead = { data: Record<string, unknown>[] | null; error: { message: string } | null; count?: number | null };

// Reads every row of a list in pages. The first page also says how many rows there are,
// so the rest are asked for together rather than one after another.
export async function readEveryRow(readRows: (first: number, last: number) => PromiseLike<RowsRead>): Promise<Record<string, unknown>[]> {
  const firstPage = await readRows(0, ROWS_PER_READ - 1);
  if (firstPage.error) throw new Error(firstPage.error.message);
  const rows = firstPage.data ?? [];
  const total = firstPage.count ?? rows.length;
  const laterPages: PromiseLike<RowsRead>[] = [];
  for (let first = ROWS_PER_READ; first < total; first += ROWS_PER_READ) {
    laterPages.push(readRows(first, first + ROWS_PER_READ - 1));
  }
  for (const page of await Promise.all(laterPages)) {
    if (page.error) throw new Error(page.error.message);
    rows.push(...(page.data ?? []));
  }
  return rows;
}
