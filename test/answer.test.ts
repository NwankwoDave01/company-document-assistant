import { describe, expect, it, vi } from "vitest";
import { type AskModel, answer, check, figures, realQuotes } from "../src/answer.ts";
import { passages, search } from "../src/search.ts";
import { mark, questions } from "../src/questions.ts";

const get = (heading: string) => passages.find((p) => p.heading === heading)!;
const pay = get("Pay day"), leave = get("Annual leave");
const reply = (text: string, quote: string, id = pay.id) => JSON.stringify({ found: true, answer: text, sources: [{ id, quote }] });
const quote = "Salaries are paid on the 25th of each month.";
/** Adds a second opinion to a scripted AI. */
const judged = (ask: AskModel, verdict: () => string = () => "PASS"): AskModel => async (system, messages, careful) => (system.startsWith("You check") ? verdict() : ask(system, messages, careful));
vi.spyOn(console, "warn").mockImplementation(() => {});

describe("search", () => {
  it("puts the right section in front of the AI using words alone, for all but a few of the test questions", () => {
    const covered = questions.filter((q) => q[2]);
    const hits = covered.filter(([q, , where]) => search(q as string, null).some((p) => `${p.doc}/${p.heading}` === where));
    expect(hits.length / covered.length).toBeGreaterThan(0.94);
  });
  it("finds a section by meaning when the words do not match", () => {
    const question = "My wife is having a baby. How much time off do I get?";
    const has = (list: { heading: string }[]) => list.some((p) => p.heading === "Paternity leave");
    expect(has(search(question, null))).toBe(false);
    expect(has(search(question, { question: [1, 0], passages: passages.map((p) => (p.heading === "Paternity leave" ? [1, 0.1] : [0, 1])) }))).toBe(true);
  });
  it("brings both the old rule and the update when a rule has changed", () => {
    const docs = search("What is the hotel limit?", null).map((p) => p.doc);
    expect(docs).toContain("expenses-update");
    expect(docs).toContain("travel-and-expenses");
  });
});

describe("proof", () => {
  it("accepts an answer with a real quote", () => {
    expect(check(reply("You are paid on the 25th.", quote), "When is pay day?", [pay])).toMatchObject({ found: true, sources: [{ doc: "staff-handbook", quotes: [quote] }] });
  });
  it("rejects a quote that is not in the documents", () => {
    expect(check(reply("You are paid on the 25th.", "Salaries are paid every Friday morning."), "When is pay day?", [pay])).toMatch(/copied exactly/);
  });
  it("rejects a figure that is not in the quoted section", () => {
    expect(check(reply("You are paid on the 28th.", quote), "When is pay day?", [pay])).toMatch(/28/);
  });
  it("does not let a figure from another section slip in", () => {
    expect(check(reply("You are paid on the 21st.", quote), "When is pay day?", [pay, leave])).toMatch(/21/);
  });
  it("fixes a right quote with the wrong passage number", () => {
    expect(check(reply("You are paid on the 25th.", quote, leave.id), "When is pay day?", [leave, pay])).toMatchObject({ sources: [{ heading: "Pay day" }] });
  });
  it("forgives different capitals, spaces and quote marks, and returns the document's own words", () => {
    expect(realQuotes("“salaries  are paid on the 25th of each month”", pay.text)).toEqual([quote]);
  });
  it("keeps every real part of a quote, without the heading or invented words", () => {
    const probation = get("Probation"), one = "New staff are on probation for three months.", three = "Probation can be extended once, by up to three more months.";
    expect(realQuotes(`Pay day: ${quote}`, pay.text)).toEqual([quote]);
    expect(realQuotes(`${quote} ... You also get a bonus in December.`, pay.text)).toEqual([quote]);
    expect(realQuotes(`${one} ${three}`, probation.text)).toEqual([one, three]);
    expect(realQuotes("You get a bonus in December. It is very large.", pay.text)).toEqual([]);
  });
  it("lets 14:00 be said as 2pm", () => {
    const hours = get("Working hours");
    expect(check(reply("It starts at 2pm.", "Warehouse staff work in two shifts: 6:00 to 14:00 and 14:00 to 22:00.", hours.id), "When does it start?", [hours])).toMatchObject({ found: true });
  });
  it("treats 5 and five, and 5000 and 5,000, as the same figure", () => {
    expect(figures("five days, ₦5,000 at 08:00")).toEqual(figures("5 days, 5000 at 8:00"));
  });
  it("reads the reply when the AI adds other text around it", () => {
    expect(check(`<think>25th?</think>Here you go:\n${reply("You are paid on the 25th.", quote)}`, "When is pay day?", [pay])).toMatchObject({ found: true });
  });
});

describe("answering", () => {
  it("gives the AI one chance to fix a bad reply", async () => {
    const ask = vi.fn().mockResolvedValueOnce(reply("You are paid on the 28th.", quote)).mockResolvedValueOnce(reply("You are paid on the 25th.", quote));
    expect(await answer(judged(ask), "Test", "When is pay day?", [], [pay])).toMatchObject({ found: true, text: "You are paid on the 25th." });
    expect(ask).toHaveBeenCalledTimes(2);
  });
  it("says it does not know rather than give an answer with no proof", async () => {
    const ask = vi.fn().mockResolvedValue(reply("You are paid on the 28th.", quote));
    expect(await answer(judged(ask), "Test", "When is pay day?", [], [pay])).toEqual({ found: false, text: "", sources: [] });
    expect(ask).toHaveBeenCalledTimes(2);
  });
  it("looks again when the AI gives up on a question the documents do answer", async () => {
    const ask = vi.fn().mockResolvedValueOnce('{"found": false, "answer": "", "sources": []}').mockResolvedValueOnce(reply("You are paid on the 25th.", quote));
    expect((await answer(judged(ask), "Test", "When is pay day?", [], [pay])).found).toBe(true);
  });
  it("tries again when the quote is real but does not prove the answer", async () => {
    const ask = vi.fn().mockResolvedValue(reply("You are paid on the 25th.", quote));
    const verdict = vi.fn().mockReturnValueOnce("The question is about something else. FAIL").mockReturnValueOnce("It matches. PASS");
    expect((await answer(judged(ask, verdict), "Test", "When is pay day?", [], [pay])).found).toBe(true);
    expect(ask).toHaveBeenCalledTimes(2);
    expect((await answer(judged(ask, () => "FAIL"), "Test", "When is pay day?", [], [pay])).found).toBe(false);
  });
  it("does not accept an answer that admits the documents do not mention it", () => {
    expect(check(reply("No. The handbook does not mention pets.", quote), "Can I bring my dog?", [pay])).toMatch(/found/);
  });
  it("accepts that the documents do not cover a question", async () => {
    const ask = vi.fn().mockResolvedValue('{"found": false, "answer": "", "sources": []}');
    expect((await answer(judged(ask), "Test", "Is there a gym?", [], [pay])).found).toBe(false);
    expect(ask).toHaveBeenCalledTimes(2);
  });
});

it("marks a test answer right only when the fact and the section are both right", () => {
  const q = questions.find(([x]) => x.startsWith("When do salaries"))!, none = questions.find(([x]) => x.includes("gym"))!;
  const from = (heading: string) => [{ doc: "staff-handbook", heading }];
  expect(mark(q, { found: true, text: "On the 25th.", sources: from("Pay day") }).ok).toBe(true);
  expect(mark(q, { found: true, text: "On the 25th.", sources: from("Overtime") }).ok).toBe(false);
  expect(mark(q, { found: false, text: "", sources: [] }).ok).toBe(false);
  expect(mark(none, { found: false, text: "", sources: [] }).ok).toBe(true);
  expect(mark(none, { found: true, text: "Yes, on floor 2.", sources: from("Pay day") }).ok).toBe(false);
});

it("has 50 test questions, each pointing at a section that exists", () => {
  expect(questions).toHaveLength(50);
  for (const [, , where] of questions) if (where) expect(passages.map((p) => `${p.doc}/${p.heading}`)).toContain(where);
});
