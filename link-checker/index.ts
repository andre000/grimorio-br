import type { Work, WorkRef } from "../reader/index.ts";

export type LinkRequest = (url: string, init: { signal: AbortSignal }) => Promise<{ status: number }>;

export type LinkVerdict = "broken" | "check-by-hand";

export type LinkProblem = {
  work: WorkRef;
  edition: { year: number; language: string; publisher: string };
  url: string;
  reason: string;
  verdict: LinkVerdict;
};

type ProbeResult = { reason: string; verdict: LinkVerdict } | undefined;

const robotBlockingStatuses = new Set([401, 403, 429]);

export type CheckOptions = { timeoutMs?: number; concurrency?: number };

class TimeoutError extends Error {}

type NetworkError = Error & { cause?: { code?: string; message?: string } };

function describeNetworkError(error: NetworkError): string {
  return error.cause?.code ?? error.cause?.message ?? error.message;
}

async function probe(url: string, request: LinkRequest, timeoutMs: number): Promise<ProbeResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new TimeoutError()), timeoutMs);
  try {
    const { status } = await request(url, { signal: controller.signal });
    if (status < 400) return undefined;
    return { reason: `HTTP ${status}`, verdict: robotBlockingStatuses.has(status) ? "check-by-hand" : "broken" };
  } catch (error) {
    if (error instanceof TimeoutError) return { reason: `Não respondeu em ${timeoutMs} ms`, verdict: "broken" };
    return { reason: `Falha de conexão: ${describeNetworkError(error as NetworkError)}`, verdict: "broken" };
  } finally {
    clearTimeout(timer);
  }
}

type LinkToCheck = Omit<LinkProblem, "reason" | "verdict">;

function linksToCheck(works: Work[]): LinkToCheck[] {
  return works.flatMap((work) =>
    work.editions.flatMap((edition) =>
      edition.whereToFind
        .filter((link) => link.status === "ok")
        .map((link) => ({
          work: { slug: work.slug, title: work.title },
          edition: { year: edition.year, language: edition.language, publisher: edition.publisher.name },
          url: link.url,
        })),
    ),
  );
}

export async function checkLinks(
  works: Work[],
  request: LinkRequest,
  { timeoutMs = 15_000, concurrency = 5 }: CheckOptions = {},
): Promise<LinkProblem[]> {
  const links = linksToCheck(works);
  const results: ProbeResult[] = new Array(links.length);
  let next = 0;
  const worker = async () => {
    while (next < links.length) {
      const index = next++;
      results[index] = await probe((links[index] as LinkToCheck).url, request, timeoutMs);
    }
  };
  await Promise.all(Array.from({ length: Math.min(concurrency, links.length) }, worker));
  return links.flatMap((link, index) => {
    const result = results[index];
    return result ? [{ ...link, ...result }] : [];
  });
}

const reportSections: { verdict: LinkVerdict; title: string; advice: string }[] = [
  {
    verdict: "broken",
    title: "Quebrados",
    advice: "Confira o link, troque a URL ou mude o `estado` para `quebrado` e a data em `verificado_em`.",
  },
  {
    verdict: "check-by-hand",
    title: "Verificar à mão",
    advice: "O site recusou o robô, mas pode estar funcionando. Abra no navegador antes de mudar qualquer coisa.",
  },
];

export function formatReport(problems: LinkProblem[], date: string): string {
  const lines = [`O verificador de links rodou em ${date}.`, ""];
  for (const section of reportSections) {
    const items = problems.filter((problem) => problem.verdict === section.verdict);
    if (items.length === 0) continue;
    lines.push(`## ${section.title} (${items.length})`, "", section.advice, "");
    for (const item of items) {
      lines.push(
        `- **${item.work.title}** (\`catalogo/obras/${item.work.slug}.md\`), Edição de ${item.edition.year} · ${item.edition.language} · ${item.edition.publisher}`,
        `  - ${item.url} — ${item.reason}`,
      );
    }
    lines.push("");
  }
  return lines.join("\n");
}
