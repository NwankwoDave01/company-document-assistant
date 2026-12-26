// Runs the whole app with a scripted AI, for tests and for working on the page without using the free allowance.
import app, { type Env } from "../src/index.ts";
import { passages } from "../src/search.ts";
export { Store } from "../src/index.ts";

const good: [RegExp, string, string, string][] = [
  [/hotel/i, "New hotel limits", "The company pays up to ₦85,000 a night in Abuja. This replaced the older limit on 1 October 2026.", "From 1 October 2026 the hotel limit is ₦60,000 a night, and ₦85,000 a night in Lagos and Abuja."],
  [/stolen/i, "Lost or stolen devices", "Report it to IT within one hour, at any time of day, on 0800 555 0142. IT locks the phone from a distance.", "Report a lost or stolen laptop or phone to IT within one hour, at any time of day, on 0800 555 0142."],
  [/carry/i, "Carrying leave over", "Yes, up to five unused days. Use them by 31 March or you lose them.", "You can carry up to five unused days into the next year. Use them by 31 March or they are lost."],
  [/invent/i, "Pay day", "Salaries are paid on the 28th.", "Salaries are paid on the 25th of each month."],
];
const AI = {
  async run(_: string, input: any) {
    if (input.text) throw new Error("No search model in tests");
    await new Promise((r) => setTimeout(r, 300));
    const asked = input.messages.findLast((m: any) => m.content.includes("Question: ")).content.split("Question: ").at(-1);
    const g = good.find(([re]) => re.test(asked));
    const content = g ? JSON.stringify({ found: true, answer: g[2], sources: [{ id: passages.find((p) => p.heading === g[1])!.id, quote: g[3] }] }) : '{"found": false, "answer": "", "sources": []}';
    return { choices: [{ message: { content } }] };
  },
};
export default { fetch: (request: Request, env: Env) => (app.fetch as any)(request, { ...env, AI }) };
