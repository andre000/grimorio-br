import type { APIContext } from "astro";
import { loadCatalog } from "#shared/catalog.ts";
import { ogCards, renderOgImage, type OgCard } from "#shared/og-image.ts";

export function getStaticPaths() {
  return ogCards(loadCatalog()).map(({ path, card }) => ({ params: { path }, props: { card } }));
}

export async function GET({ props }: APIContext<{ card: OgCard }>) {
  return new Response(await renderOgImage(props.card), { headers: { "Content-Type": "image/png" } });
}
