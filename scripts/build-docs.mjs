// Reads every .md file in /docs and writes src/documents.ts.
// A document starts with "# Title" and, on the next line, "Updated: 1 March 2026". Each "## Heading" is one section.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";

const dir = new URL("../docs/", import.meta.url);
const documents = readdirSync(dir).filter((f) => f.endsWith(".md")).sort().map((file) => {
  const text = readFileSync(new URL(file, dir), "utf8").replace(/\r/g, "");
  const title = /^# (.+)$/m.exec(text)?.[1]?.trim();
  const updated = /^Updated: (.+)$/m.exec(text)?.[1]?.trim();
  if (!title || !updated || Number.isNaN(Date.parse(updated))) throw new Error(`${file} needs "# Title" and "Updated: 1 March 2026" at the top`);
  const sections = text.split(/^## /m).slice(1).map((s) => {
    const [heading, ...body] = s.split("\n");
    return { heading: heading.trim(), text: body.join("\n").trim() };
  }).filter((s) => s.text);
  if (!sections.length) throw new Error(`${file} has no "## Heading" sections`);
  return { id: file.replace(/^\d+-|\.md$/g, ""), title, updated, sections };
});
if (new Set(documents.map((d) => d.id)).size !== documents.length) throw new Error("Two documents have the same name");

writeFileSync(new URL("../src/documents.ts", import.meta.url), `// Made by scripts/build-docs.mjs from the files in /docs. Do not edit by hand.
export type Document = { id: string; title: string; updated: string; sections: { heading: string; text: string }[] };

export const documents: Document[] = ${JSON.stringify(documents, null, 2)};
`);
console.log(`${documents.length} documents, ${documents.reduce((n, d) => n + d.sections.length, 0)} sections`);
