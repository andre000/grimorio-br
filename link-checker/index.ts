import type { Edition, Work, WorkRef } from "../reader/index.ts";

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

const skippedHosts = [
  "ludopedia.com.br",
  "retropunk.com.br",
  "drivethrurpg.com",
  "skoob.com.br",
  "assimilareditora.com.br",
];

function isSkipped(url: string): boolean {
  const { hostname } = new URL(url);
  return skippedHosts.some((host) => hostname === host || hostname.endsWith(`.${host}`));
}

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

type EditionContext = Pick<LinkProblem, "work" | "edition">;

function contextOf(work: Work, edition: Edition): EditionContext {
  return {
    work: { slug: work.slug, title: work.title },
    edition: { year: edition.year, language: edition.language, publisher: edition.publisher.name },
  };
}

function linksToCheck(works: Work[]): LinkToCheck[] {
  return works.flatMap((work) =>
    work.editions.flatMap((edition) =>
      edition.whereToFind
        .filter((link) => link.status === "ok" && !isSkipped(link.url))
        .map((link) => ({ ...contextOf(work, edition), url: link.url })),
    ),
  );
}

export type CrowdfundingEdition = EditionContext & { expectedDelivery?: string; urls: string[] };

function isDue(edition: Edition, month: string): boolean {
  return edition.expectedDelivery === undefined || edition.expectedDelivery < month;
}

export function crowdfundingEditions(works: Work[], month: string): CrowdfundingEdition[] {
  return works.flatMap((work) =>
    work.editions
      .filter((edition) => edition.crowdfunding && isDue(edition, month))
      .map((edition) => ({
        ...contextOf(work, edition),
        ...(edition.expectedDelivery !== undefined && { expectedDelivery: edition.expectedDelivery }),
        urls: edition.whereToFind.map((link) => link.url),
      })),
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

function editionLine({ work, edition }: EditionContext): string {
  return `- **${work.title}** (\`catalogo/obras/${work.slug}.md\`), Edição de ${edition.year} · ${edition.language} · ${edition.publisher}`;
}

export function formatReport(problems: LinkProblem[], date: string, crowdfunding: CrowdfundingEdition[] = []): string {
  const lines = [`O verificador de links rodou em ${date}.`, ""];
  for (const section of reportSections) {
    const items = problems.filter((problem) => problem.verdict === section.verdict);
    if (items.length === 0) continue;
    lines.push(`## ${section.title} (${items.length})`, "", section.advice, "");
    for (const item of items) {
      lines.push(editionLine(item), `  - ${item.url} — ${item.reason}`);
    }
    lines.push("");
  }
  if (crowdfunding.length > 0) {
    lines.push(
      `## Em financiamento (${crowdfunding.length})`,
      "",
      "Confira se o livro já saiu. Se saiu, apague `em_financiamento` e `entrega_prevista` e troque o `ano` pelo ano em que ele saiu. Se ainda não saiu, ponha a nova data em `entrega_prevista`.",
      "",
    );
    for (const item of crowdfunding) {
      const delivery = item.expectedDelivery ? ` · entrega prevista para ${item.expectedDelivery}` : "";
      lines.push(`${editionLine(item)}${delivery}`, ...item.urls.map((url) => `  - ${url}`));
    }
    lines.push("");
  }
  return lines.join("\n");
}
