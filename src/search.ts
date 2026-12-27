import { documents } from "./documents.ts";

export type Passage = { id: number; doc: string; title: string; updated: string; section: number; heading: string; text: string };

export const passages: Passage[] = documents
  .flatMap((d) => d.sections.map((s, i) => ({ doc: d.id, title: d.title, updated: d.updated, section: i, heading: s.heading, text: s.text })))
  .map((p, id) => ({ id, ...p }));

/** What the meaning search reads for each passage. */
export const searchText = (p: Passage) => `${p.title}. ${p.heading}. ${p.text}`;

const common = new Set("a an and are as at be but by can do does for from how i if in is it me my of on or our she he so that the their them they this to was we what when where which who will with you your am get go have has much many there any".split(" "));
const stem = (w: string) => (w.length > 4 ? w.replace(/(ies)$/, "y").replace(/(ing|ed|es|s)$/, "").replace(/(.)\1$/, "$1").replace(/e$/, "") : w.replace(/s$/, ""));
export const words = (s: string) =>
  (s.toLowerCase().normalize("NFKD").match(/[a-z]+|\d[\d,.:]*/g) ?? []).filter((w) => !common.has(w)).map((w) => (/\d/.test(w) ? w.replace(/[,.:]+$/, "").replace(/,/g, "") : stem(w)));

// Word search (BM25). Titles and headings count more than body text.
const index = passages.map((p) => {
  const counts = new Map<string, number>();
  for (const w of [...words(p.text), ...words(p.heading), ...words(p.heading), ...words(p.title)]) counts.set(w, (counts.get(w) ?? 0) + 1);
  return { counts, length: [...counts.values()].reduce((a, b) => a + b, 0) };
});
const average = index.reduce((n, d) => n + d.length, 0) / index.length;
const seenIn = new Map<string, number>();
for (const d of index) for (const w of d.counts.keys()) seenIn.set(w, (seenIn.get(w) ?? 0) + 1);

const byWords = (question: string) => {
  const asked = [...new Set(words(question))];
  return passages
    .map((p) => {
      const d = index[p.id]!;
      let score = 0;
      for (const w of asked) {
        const n = d.counts.get(w);
        if (!n) continue;
        const rare = Math.log(1 + (index.length - seenIn.get(w)! + 0.5) / (seenIn.get(w)! + 0.5));
        score += (rare * n * 2.2) / (n + 1.2 * (0.25 + (0.75 * d.length) / average));
      }
      return { id: p.id, score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);
};

const closeness = (a: ArrayLike<number>, b: ArrayLike<number>) => {
  let ab = 0, aa = 0, bb = 0;
  for (let i = 0; i < a.length; i++) { ab += a[i]! * b[i]!; aa += a[i]! ** 2; bb += b[i]! ** 2; }
  return ab / (Math.sqrt(aa * bb) || 1);
};

export type Vectors = { question: ArrayLike<number>; passages: ArrayLike<number>[] };

/** The best passages for a question. Joins the word search and the meaning search by rank; without vectors it uses words alone. */
export const search = (question: string, vectors: Vectors | null, limit = 8): Passage[] => {
  const lists = [{ ids: byWords(question).map((r) => r.id), weight: 1 }];
  if (vectors) lists.push({ weight: 1.5, ids: vectors.passages.map((v, id) => ({ id, score: closeness(vectors.question, v) })).sort((a, b) => b.score - a.score).slice(0, 20).map((r) => r.id) });
  const total = new Map<number, number>();
  for (const { ids, weight } of lists) ids.forEach((id, rank) => total.set(id, (total.get(id) ?? 0) + weight / (rank + 8)));
  return [...total].sort((a, b) => b[1] - a[1]).slice(0, limit).map(([id]) => passages[id]!);
};
