export type MonthlyPoint = { date: string; value: number };
export type HistoryPeriod = "6" | "12" | "all";

export function readHistory(value: unknown, latest: MonthlyPoint): MonthlyPoint[] | undefined {
  if (value == null) return undefined;
  if (!Array.isArray(value) || !value.length || value.length > 60) throw new Error("Invalid history length");
  const result: MonthlyPoint[] = [];
  for (const row of value) {
    if (!row || typeof row !== "object" || typeof row.date !== "string" || !/^\d{4}-(?:0[1-9]|1[0-2])-01$/.test(row.date) ||
        typeof row.value !== "number" || !Number.isFinite(row.value) || row.value <= 0 || (result.length && row.date <= result[result.length - 1].date))
      throw new Error("Invalid monthly observation");
    result.push({ date: row.date, value: row.value });
  }
  const last = result[result.length - 1];
  if (last.date !== latest.date || last.value !== latest.value) throw new Error("History disagrees with the latest observation");
  return result;
}

export function monthNumber(date: string) {
  return Number(date.slice(0, 4)) * 12 + Number(date.slice(5, 7)) - 1;
}

export function historyWindow(points: readonly MonthlyPoint[], period: HistoryPeriod) {
  if (period === "all" || !points.length) return points;
  const oldestMonth = monthNumber(points[points.length - 1].date) - Number(period) + 1;
  return points.filter(row => monthNumber(row.date) >= oldestMonth);
}
