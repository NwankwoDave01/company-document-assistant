import type { AskModel } from "./answer.ts";
import { type Vectors, passages, searchText } from "./search.ts";
import type { Store } from "./store.ts";

const inTime = <T>(work: Promise<T>, ms: number) => {
  let timer: ReturnType<typeof setTimeout>;
  const late = new Promise<never>((_, no) => { timer = setTimeout(() => no(new Error("The AI took too long")), ms); });
  return Promise.race([work, late]).finally(() => clearTimeout(timer));
};

/** Cloudflare Workers AI. It needs no key, and on the free plan it stops at the daily allowance instead of charging. */
export const askCloudflare = (ai: Ai, model: string): AskModel => async (system, messages, careful) => {
  const raw: any = await inTime(ai.run(model as any, {
    messages: [{ role: "system", content: system }, ...messages],
    max_completion_tokens: careful ? 2500 : 700,
    temperature: 0.1,
    chat_template_kwargs: { enable_thinking: careful },
  } as any), careful ? 30_000 : 20_000);
  return String(raw?.choices?.[0]?.message?.content ?? raw?.response ?? "");
};

const embed = async (ai: Ai, model: string, text: string[]): Promise<number[][]> => {
  const out: any = await inTime(ai.run(model as any, { text } as any), 15_000);
  if (out?.data?.length !== text.length) throw new Error("The search model sent back the wrong number of results");
  return out.data;
};

export const hashOf = async (text: string) =>
  [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)))].map((b) => b.toString(16).padStart(2, "0")).join("");

let saved: Float32Array[] | undefined;

/** Vectors for the meaning search. The documents are read once and saved until they change. Null means: use words only. */
export const vectorsFor = async (ai: Ai, model: string, store: DurableObjectStub<Store>, question: string): Promise<Vectors | null> => {
  try {
    if (!saved) {
      const texts = passages.map(searchText);
      const hash = await hashOf(model + texts.join("\n"));
      let data = await store.vectors(hash);
      if (!data) {
        const rows: number[][] = [];
        for (let i = 0; i < texts.length; i += 50) rows.push(...(await embed(ai, model, texts.slice(i, i + 50))));
        data = new Float32Array(rows.flat()).buffer as ArrayBuffer;
        await store.saveVectors(hash, data);
      }
      const all = new Float32Array(data), size = all.length / passages.length;
      saved = passages.map((_, i) => all.subarray(i * size, (i + 1) * size));
    }
    return { question: (await embed(ai, model, [question]))[0]!, passages: saved };
  } catch (err) {
    console.warn("[search] using words only:", err instanceof Error ? err.message : err);
    return null;
  }
};
