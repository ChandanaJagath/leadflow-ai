import { format, startOfDay, subDays } from "date-fns";

export function getLastNDaysKeys(n: number): string[] {
  const today = startOfDay(new Date());
  return Array.from({ length: n }).map((_, i) => {
    const d = subDays(today, n - 1 - i);
    return format(d, "yyyy-MM-dd");
  });
}

export function countByDay(timestamps: Date[], dayKeys: string[]): Record<string, number> {
  const map = Object.fromEntries(dayKeys.map((k) => [k, 0])) as Record<string, number>;
  for (const t of timestamps) {
    const key = format(startOfDay(t), "yyyy-MM-dd");
    if (key in map) map[key] += 1;
  }
  return map;
}
