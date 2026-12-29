import type { NamedRef, Person, Publisher, Work } from "#reader";
import { ogImagePath, workDescription } from "./seo.ts";

const CONTEXT = "https://schema.org";

function absolute(path: string, site: URL): string {
  return new URL(path, site).href;
}

function personRef(person: NamedRef, site: URL) {
  return { "@type": "Person", name: person.name, url: absolute(`/pessoas/${person.slug}/`, site) };
}

function sameAs(links: { url: string }[]) {
  return links.length > 0 ? { sameAs: links.map((link) => link.url) } : {};
}

export function serializeJsonLd(data: object): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function websiteData(site: URL, name: string): object {
  return {
    "@context": CONTEXT,
    "@type": "WebSite",
    name,
    alternateName: "Grimório",
    url: absolute("/", site),
    inLanguage: "pt-BR",
    publisher: {
      "@type": "Organization",
      name,
      url: absolute("/", site),
      logo: absolute("/logo.png", site),
    },
    potentialAction: {
      "@type": "SearchAction",
      target: `${absolute("/busca/", site)}?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function workData(work: Work, site: URL): object {
  return {
    "@context": CONTEXT,
    "@type": "Book",
    name: work.title,
    url: absolute(`/obras/${work.slug}/`, site),
    description: workDescription(work),
    image: absolute(ogImagePath(`/obras/${work.slug}/`), site),
    genre: work.genres.map((genre) => genre.name),
    author: work.authors.map((author) => personRef(author, site)),
    workExample: work.editions.map((edition) => ({
      "@type": "Book",
      ...(edition.crowdfunding ? {} : { datePublished: edition.releaseDate ?? String(edition.year) }),
      inLanguage: edition.language,
      publisher: {
        "@type": "Organization",
        name: edition.publisher.name,
        url: absolute(`/editoras/${edition.publisher.slug}/`, site),
      },
      ...(edition.isbn ? { isbn: edition.isbn } : {}),
    })),
  };
}

export function publisherData(publisher: Publisher, site: URL): object {
  return {
    "@context": CONTEXT,
    "@type": "Organization",
    name: publisher.name,
    url: absolute(`/editoras/${publisher.slug}/`, site),
    ...sameAs(publisher.socialLinks),
  };
}

export function personData(person: Person, site: URL): object {
  return {
    "@context": CONTEXT,
    "@type": "Person",
    name: person.name,
    url: absolute(`/pessoas/${person.slug}/`, site),
    ...sameAs(person.socialLinks),
  };
}

export function breadcrumbData(items: { name: string; path: string }[], site: URL): object {
  return {
    "@context": CONTEXT,
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absolute(item.path, site),
    })),
  };
}

export function itemListData(works: Work[], site: URL): object {
  return {
    "@context": CONTEXT,
    "@type": "ItemList",
    itemListElement: works.map((work, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: work.title,
      url: absolute(`/obras/${work.slug}/`, site),
    })),
  };
}
