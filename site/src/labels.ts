const languages = new Intl.DisplayNames("pt-BR", { type: "language", fallback: "code" });
const regions = new Intl.DisplayNames("pt-BR", { type: "region", fallback: "code" });

function displayName(names: Intl.DisplayNames, code: string): string {
  try {
    const name = names.of(code) ?? code;
    return name.charAt(0).toLocaleUpperCase("pt-BR") + name.slice(1);
  } catch {
    return code;
  }
}

export function languageName(code: string): string {
  return displayName(languages, code);
}

export function countryName(code: string): string {
  return displayName(regions, code);
}
