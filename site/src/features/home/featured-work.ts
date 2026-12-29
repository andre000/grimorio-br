import { createHash } from "node:crypto";
import type { Work } from "#reader";

export function weekNumber(now: Date): number {
  const brazilDays = (now.getTime() - 3 * 3_600_000) / 86_400_000;
  return Math.floor((brazilDays + 3) / 7);
}

function score(work: Work, week: number): string {
  return createHash("sha256").update(`${week}:${work.slug}`).digest("hex");
}

export function featuredWork(works: Work[], week: number): Work | undefined {
  return works
    .map((work) => ({ work, score: score(work, week) }))
    .sort((a, b) => (a.score < b.score ? -1 : 1))[0]?.work;
}
