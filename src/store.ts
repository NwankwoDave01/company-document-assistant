import { DurableObject } from "cloudflare:workers";

/** The app's own small database: daily limits, saved search vectors, and the questions the documents could not answer. */
export class Store extends DurableObject {
  constructor(ctx: DurableObjectState, env: unknown) {
    super(ctx, env as never);
    ctx.storage.sql.exec(`
      CREATE TABLE IF NOT EXISTS usage (key TEXT PRIMARY KEY, day TEXT NOT NULL, n INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS vectors (hash TEXT PRIMARY KEY, data BLOB NOT NULL);
      CREATE TABLE IF NOT EXISTS tests (n INTEGER PRIMARY KEY, day TEXT NOT NULL, ok INTEGER NOT NULL, answered INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS gaps (question TEXT PRIMARY KEY, times INTEGER NOT NULL, last INTEGER NOT NULL);
    `);
  }

  /** Counts one more use of each key and says which one, if any, is over its limit. Nothing is counted when one is. */
  take(day: string, limits: [key: string, limit: number][]): string | null {
    const sql = this.ctx.storage.sql;
    sql.exec("DELETE FROM usage WHERE day <> ?", day);
    for (const [key, limit] of limits) {
      const n = sql.exec<{ n: number }>("SELECT n FROM usage WHERE key = ?", key).toArray()[0]?.n ?? 0;
      if (n >= limit) return key;
    }
    for (const [key] of limits) sql.exec("INSERT INTO usage VALUES (?, ?, 1) ON CONFLICT (key) DO UPDATE SET n = n + 1", key, day);
    return null;
  }

  vectors(hash: string): ArrayBuffer | null {
    return this.ctx.storage.sql.exec<{ data: ArrayBuffer }>("SELECT data FROM vectors WHERE hash = ?", hash).toArray()[0]?.data ?? null;
  }

  saveVectors(hash: string, data: ArrayBuffer) {
    this.ctx.storage.sql.exec("DELETE FROM vectors"); // the documents changed, so the old ones are no use
    this.ctx.storage.sql.exec("INSERT INTO vectors VALUES (?, ?)", hash, data);
  }

  saveTest(n: number, day: string, ok: boolean, answered: boolean) {
    if (n === 0) this.ctx.storage.sql.exec("DELETE FROM tests"); // a new run starts
    this.ctx.storage.sql.exec("INSERT OR REPLACE INTO tests VALUES (?, ?, ?, ?)", n, day, +ok, +answered);
  }

  /** The result of the last full test, or null if it has not been run to the end. */
  score(total: number) {
    const r = this.ctx.storage.sql.exec<{ done: number; passed: number; day: string }>("SELECT COUNT(*) done, COALESCE(SUM(ok), 0) passed, COALESCE(MAX(day), '') day FROM tests").one();
    return r.done === total ? { total, passed: r.passed, day: r.day } : null;
  }

  addGap(question: string) {
    this.ctx.storage.sql.exec("INSERT INTO gaps VALUES (?, 1, ?) ON CONFLICT (question) DO UPDATE SET times = times + 1, last = excluded.last", question, Date.now());
    this.ctx.storage.sql.exec("DELETE FROM gaps WHERE question NOT IN (SELECT question FROM gaps ORDER BY last DESC LIMIT 300)");
  }

  gaps() {
    return this.ctx.storage.sql.exec<{ question: string; times: number; last: number }>("SELECT * FROM gaps ORDER BY times DESC, last DESC LIMIT 100").toArray();
  }
}
