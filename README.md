# Company Document Assistant

Answers staff questions from a company's own documents, and shows the exact sentence behind every answer. If the documents do not say, it says so and saves the question for the owner.

## How it works

1. `scripts/build-docs.mjs` splits every document into sections.
2. A question is searched two ways: by words (BM25) and by meaning (bge-m3 embeddings). The two lists are joined by rank, and the best eight sections go to the AI.
3. The AI must answer with a quote from a section.
4. The code checks the reply before anyone sees it. The page then opens the document and highlights the quoted sentence.

## What keeps it honest

- **No quote, no answer.** A quote that is not in the documents, word for word, is thrown away.
- **No invented figures.** Every number in an answer must be in the section it quotes, or in the question.
- **A second opinion.** A separate AI call checks that the quoted section really answers the question, for the right case.
- **A second look.** If a reply fails these checks, or the AI says there is no answer, it is asked once more to read every passage again. If there is still no proof, the person is told the documents do not answer the question.
- **The newest rule wins.** Sections carry their document's date, so an update replaces an older policy.
- **Gaps are saved.** `/owner` lists what people asked that the documents do not cover.

The free AI model is small, and it can still misread a rule that has several cases in one sentence. These checks prove where an answer came from. They cannot prove that the AI read the sentence correctly, which is what the test below is for.

## The test

`src/questions.ts` holds 50 questions: 42 the documents answer (including outdated rules, a wrong assumption and Pidgin) and 8 they do not. An answer passes only if it states the key fact and quotes the right section, or admits there is no answer. Open `/owner` and press "Run the test". The result shows on the demo page.

## What it costs

The demo is free to run. The AI is Cloudflare Workers AI, which includes 10,000 free units ("neurons") a day and needs no key. On Cloudflare's free plan it stops when the allowance is used up, and starts again at midnight UTC. Limits per visitor and per day are in `wrangler.jsonc`.

## Use it for another company

Replace the files in `/docs` and set `COMPANY` in `wrangler.jsonc`. Each file is Markdown:

```
# Leave policy
Updated: 15 January 2026

## Annual leave
Full-time staff get 21 working days...
```

Then write new questions in `src/questions.ts`.

## Run it locally

```bash
npm install
npx wrangler login   # the free AI runs on your Cloudflare account
npm run dev          # opens on http://localhost:8787
npm test             # search, proof checks and marking, no AI needed
npx wrangler dev -c test/wrangler.jsonc   # the whole app with a scripted AI
```

## Put it online (Cloudflare Workers)

1. In the Cloudflare dashboard, open Workers & Pages, create an application and import this repository. Keep the name `company-document-assistant` and the deploy command `npx wrangler deploy`. There is no database to create.
2. After the first deploy, add a secret called `OWNER_KEY` in the Worker's settings to open `/owner`.

Every push to `main` then publishes itself.

## Limits

- Documents are Markdown files. Word and PDF files need converting first.
- Everyone who can open the page can read every document. A real company needs a sign-in, such as Cloudflare Access, in front of it.
- It is built for hundreds of sections. Many thousands would need a vector database such as Vectorize.

## Built with

TypeScript, Cloudflare Workers, Durable Objects (SQLite) and Workers AI. Fonts: Schibsted Grotesk and Newsreader (SIL Open Font License).
