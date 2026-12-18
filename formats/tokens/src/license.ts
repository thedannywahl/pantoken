import license from "../generated/lucide-license.json" with { type: "json" };
import type { Token } from "@pantoken/model";

/** The Lucide ISC and Feather MIT notices for icon artwork. */
export const lucideLicense: string = license;

/**
 * Format the icon notices as a preserved CSS or JavaScript comment.
 *
 * @returns A license comment for a standalone artifact.
 */
export function lucideLicenseComment(): string {
  if (license.includes("*/")) throw new Error("Lucide notice cannot be represented in a comment");
  return `/*!\n${license}*/\n`;
}

/**
 * Find the names of Lucide icons in an IR.
 *
 * @param tokens - The token IR.
 * @returns Icon names without the token prefix.
 */
export function lucideIconNames(tokens: readonly Token[]): Set<string> {
  return new Set(
    tokens
      .filter((token) => token.meta?.kind === "icon" && token.meta.source === "lucide")
      .map((token) => token.name.replace(/^--instui-icon-/, "")),
  );
}

/**
 * Include the icon notices in an SVG or Android vector XML document.
 *
 * @param xml - The XML document.
 * @returns The document with the notices after its XML declaration, if present.
 */
export function withLucideLicense(xml: string): string {
  const notice = license.replace("\n---\n", "\n");
  if (notice.includes("--")) throw new Error("Lucide notice cannot be represented in XML comments");
  return xml.replace(
    /^(\s*<\?xml\b[^?]*\?>\s*)?/u,
    (_match, declaration: string | undefined) => `${declaration ?? ""}<!--\n${notice}-->\n`,
  );
}
