import { appendFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { checkLinks, crowdfundingEditions, formatReport, type LinkRequest } from "../link-checker/index.ts";
import { readCatalog } from "../reader/index.ts";

const result = readCatalog(join(process.cwd(), "catalogo"));
if (!result.ok) {
  console.error("O catálogo tem erros. Rode `pnpm validate` antes de verificar os links.");
  process.exit(1);
}

const request: LinkRequest = async (url, { signal }) => {
  const response = await fetch(url, {
    redirect: "follow",
    signal,
    headers: { "user-agent": "Mozilla/5.0 (compatible; GrimorioBR-LinkChecker; +https://grimoriobr.com)" },
  });
  await response.body?.cancel();
  return { status: response.status };
};

const problems = await checkLinks(result.catalog.works, request);
const today = new Date().toISOString().slice(0, 10);
const crowdfunding = crowdfundingEditions(result.catalog.works, today.slice(0, 7));
const report = formatReport(problems, today, crowdfunding);
const items = problems.length + crowdfunding.length;

if (process.env.REPORT_PATH) writeFileSync(process.env.REPORT_PATH, report);
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `problems=${items}\n`);
console.log(items === 0 ? "Nenhum problema nos links." : report);
