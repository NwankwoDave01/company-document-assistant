import { askCloudflare, hashOf, vectorsFor } from "./ai.ts";
import { type AskModel, type Turn, answer } from "./answer.ts";
import { documents } from "./documents.ts";
import { mark, questions } from "./questions.ts";
import { search, words } from "./search.ts";
import type { Store } from "./store.ts";
export { Store } from "./store.ts";

export type Env = {
  AI: Ai; STORE: DurableObjectNamespace<Store>;
  COMPANY: string; MODEL: string; SEARCH_MODEL: string; ANSWERS_PER_DAY: string; QUESTIONS_PER_VISITOR: string;
  /** Secret. Opens /owner. */
  OWNER_KEY?: string;
};

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "no-store" } });
const clean = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");
const storeOf = (env: Env) => env.STORE.get(env.STORE.idFromName("main"));

/** A short follow-up such as "and in Abuja?" only makes sense with the question before it. */
const searchFor = (question: string, history: Turn[]) => {
  const last = history.at(-1);
  const followsOn = /^(and|but|so|what about|how about|ok)\b|\b(it|that|this|they|them|those)\b/i.test(question) || words(question).length < 2;
  return last && followsOn ? `${last.question} ${question}` : question;
};

const answerTo = async (env: Env, question: string, history: Turn[], notes: string[] = []) => {
  const looked = searchFor(question, history);
  const found = search(looked, await vectorsFor(env.AI, env.SEARCH_MODEL, storeOf(env), looked));
  const model: AskModel = askCloudflare(env.AI, env.MODEL);
  return { found, result: await answer(model, env.COMPANY, question, history, found, notes) };
};

/** The page also runs on Vercel, which has no AI or database, so it calls this Worker from there. The daily limits still apply. */
const fromVercel = (origin: string) => /^https:\/\/([a-z0-9-]+-)?company-document-assistant(-[a-z0-9-]+)?\.vercel\.app$/.test(origin);
const allowed = (request: Request) => {
  const origin = request.headers.get("origin") ?? "";
  return origin === new URL(request.url).origin || fromVercel(origin);
};
const share = (request: Request, response: Response) => {
  const origin = request.headers.get("origin") ?? "";
  response.headers.append("vary", "Origin");
  if (fromVercel(origin)) {
    response.headers.set("access-control-allow-origin", origin);
    response.headers.set("access-control-allow-headers", "content-type");
    response.headers.set("access-control-max-age", "86400");
  }
  return response;
};

const ask = async (request: Request, env: Env) => {
  if (!allowed(request)) return json({ error: "Not allowed." }, 403);
  const body = await request.json<{ question?: unknown; history?: unknown }>().catch(() => null);
  const question = clean(body?.question, 300);
  if (question.length < 3) return json({ error: "Type a question first." }, 400);
  const history: Turn[] = (Array.isArray(body?.history) ? body.history : []).slice(-2)
    .map((t: any) => ({ question: clean(t?.question, 300), answer: clean(t?.answer, 600) })).filter((t: Turn) => t.question && t.answer);

  const store = storeOf(env), day = new Date().toISOString().slice(0, 10);
  const visitor = `visitor|${request.headers.get("cf-connecting-ip") ?? "local"}`;
  const over = await store.take(day, [[visitor, Number(env.QUESTIONS_PER_VISITOR) || 20], ["all", Number(env.ANSWERS_PER_DAY) || 150]]);
  if (over) return json({ error: `${over === "all" ? "The demo has" : "You have"} reached today's limit for free questions. It opens again at 1am Lagos time.` }, 429);

  const notes: string[] = [];
  const { result, found } = await answerTo(env, question, history, notes);
  if (result.found) return json({ ...result, notes });
  await store.addGap(question);
  return json({ ...result, notes, closest: found.slice(0, 3).map((p) => ({ doc: p.doc, title: p.title, section: p.section, heading: p.heading })) });
};

const same = async (a: string, b: string) => {
  const [x, y] = await Promise.all([a, b].map((s) => crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))));
  return new Uint8Array(x!).every((v, i) => v === new Uint8Array(y!)[i]);
};
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const signIn = (problem: string, status: number) => new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Owner sign-in</title>
<style>body{font:18px/1.5 system-ui;max-width:26rem;margin:4rem auto;padding:0 1rem;color:#1b2a80}form{display:grid;gap:.7rem}input,button{font:inherit;padding:.7rem .9rem;border:2px solid #1b2a80;border-radius:.5rem}button{background:#1b2a80;color:#fff;font-weight:700;cursor:pointer}[role=alert]{color:#a3123a}</style>
<h1>Owner sign-in</h1>${problem ? `<p role="alert">${esc(problem)}</p>` : ""}
<form method="post" action="/owner"><label for="p">Password (your OWNER_KEY)</label><input id="p" name="password" type="password" autocomplete="current-password" required autofocus><button>Sign in</button></form></html>`,
  { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });

/** For the owner: questions the documents do not answer, and a button that runs the 50-question test. */
const owner = async (request: Request, env: Env) => {
  if (!env.OWNER_KEY) return new Response("Add a secret called OWNER_KEY first.", { status: 503 });
  const url = new URL(request.url), pass = await hashOf(`owner|${env.OWNER_KEY}`);
  const cookie = /(?:^|;\s*)owner=([a-f0-9]{64})(?:;|$)/.exec(request.headers.get("cookie") ?? "")?.[1] ?? "";
  if (!(await same(cookie, pass))) {
    if (request.method !== "POST" || url.searchParams.has("test")) return signIn("", request.method === "POST" ? 401 : 200);
    if (request.headers.get("origin") !== url.origin) return signIn("Open this page directly and try again.", 403);
    const visitor = `sign-in|${request.headers.get("cf-connecting-ip") ?? "local"}`;
    if (await storeOf(env).take(new Date().toISOString().slice(0, 10), [[visitor, 20]])) return signIn("Too many tries today. Try again tomorrow.", 429);
    const typed = (await request.formData().catch(() => null))?.get("password");
    if (typeof typed !== "string" || !(await same(typed.trim(), env.OWNER_KEY.trim()))) return signIn("That password is not right. It is the value you saved as OWNER_KEY in Cloudflare.", 401);
    return new Response(null, { status: 303, headers: { location: "/owner", "set-cookie": `owner=${pass}; Path=/owner; Max-Age=2592000; HttpOnly; Secure; SameSite=Strict` } });
  }
  if (request.method === "POST") {
    const n = Number(url.searchParams.get("test")), q = questions[n];
    if (request.headers.get("origin") !== url.origin || !q) return json({ error: "Not allowed." }, 403);
    const notes: string[] = [];
    const { result, found } = await answerTo(env, q[0], [], notes);
    const m = mark(q, result);
    await storeOf(env).saveTest(n, new Date().toISOString().slice(0, 10), m.ok, m.answered);
    return json({ question: q[0], ...m, said: result.text || "The documents do not answer that.", from: result.sources.map((s) => `${s.title}: ${s.heading}`), notes: [...notes, ...(q[2] && !found.some((p) => `${p.doc}/${p.heading}` === q[2]) ? ["The search did not find the right section."] : [])] });
  }
  const gaps = await storeOf(env).gaps();
  return new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>For the owner</title>
<style>body{font:17px/1.5 system-ui;max-width:44rem;margin:2rem auto;padding:0 1rem}li{padding:.7rem 0;border-top:1px solid #ddd}ul{list-style:none;padding:0}button{font:inherit;padding:.6rem 1.1rem}</style>
<h1>Questions your documents do not answer</h1><ul>${gaps.map((g) => `<li>${esc(g.question)}<br>Asked ${g.times === 1 ? "once" : `${g.times} times`}</li>`).join("") || "<li>None yet.</li>"}</ul>
<h1>Test with ${questions.length} questions</h1><p>Asks every test question and marks the answers. It takes a few minutes and uses part of the free daily AI allowance. Keep this page open until it ends.</p>
<button id="run">Run the test</button><p id="sum" role="status"></p><p id="fails" hidden><button id="copy">Copy the failures</button></p><ul id="out"></ul>
<script>
const $ = (id) => document.getElementById(id), total = ${questions.length};
$("run").onclick = async () => {
  $("run").disabled = true; $("out").replaceChildren(); $("fails").hidden = true; let passed = 0; const failed = [];
  for (let n = 0; n < total; n++) {
    let r, tries = 0;
    do { const res = await fetch("/owner?test=" + n, { method: "POST" }).catch(() => null); r = res && res.ok ? await res.json() : null; if (!r) await new Promise((d) => setTimeout(d, 4000)); } while (!r && ++tries < 3);
    if (!r) { $("sum").textContent = "Stopped at question " + (n + 1) + ". The AI did not answer, perhaps because today's free allowance is used up."; break; }
    passed += r.ok; $("sum").textContent = passed + " of " + (n + 1) + " passed so far";
    const li = document.createElement("li"), b = document.createElement("b"); b.textContent = (r.ok ? "Pass: " : "Fail: ") + r.question;
    li.append(b, document.createElement("br"), r.said + (r.from.length ? " (" + r.from.join("; ") + ")" : "")); $("out").append(li);
    if (!r.ok) { failed.push([r.question, r.said, r.from.join("; "), ...r.notes].filter(Boolean).join(" | ")); if (r.notes.length) li.append(document.createElement("br"), r.notes.join(" ")); }
    if (n === total - 1) $("sum").textContent = "Finished: " + passed + " of " + total + " passed. The result now shows on the demo page.";
  }
  $("run").disabled = false;
  $("fails").hidden = !failed.length;
  $("copy").onclick = async () => { await navigator.clipboard.writeText(failed.join("\\n")); $("copy").textContent = "Copied"; };
};
</script></html>`,
    { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
};

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    try {
      if (pathname.startsWith("/api/") && request.method === "OPTIONS") return share(request, new Response(null, { status: 204 }));
      if (pathname === "/api/documents" && request.method === "GET") return share(request, json({ company: env.COMPANY, documents, score: await storeOf(env).score(questions.length) }));
      if (pathname === "/api/ask" && request.method === "POST") return share(request, await ask(request, env));
      if (pathname === "/owner") return await owner(request, env);
      return new Response("Not found", { status: 404 });
    } catch (err) {
      console.error("[server]", err instanceof Error ? err.stack : err);
      return share(request, json({ error: "The AI did not answer. Please try again in a minute." }, 502));
    }
  },
} satisfies ExportedHandler<Env>;
