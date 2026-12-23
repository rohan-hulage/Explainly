# Explainly

An interactive learning companion that turns curious questions into approachable explanations, step-by-step diagrams, real-life examples, and quick knowledge checks.

## Get started

```bash
npm install
npm run dev
```

Run the checks with `npm run build`, `npm run lint` and `npm test`.

## Deploy

Explainly runs as one Node server (version 22.18 to 24) that serves the site and the lesson API:

```bash
npm install
npm run build
npm start
```

On a hosting service, use `npm install && npm run build` as the build command and `npm start` as the start command. The health check path is `/api/health`.

Set `AI_API_KEY` in the host's settings. The other settings are optional and listed in `.env.example`. Three matter in production:

- `CLIENT_IP_HEADER` is the header where the host's proxy puts the visitor's address, often `x-forwarded-for`. Without it, all visitors behind a proxy share one limit. Leave it unset if visitors connect directly, because they could then dodge the limit.
- `CACHE_DIR` on a persistent disk, so saved lessons survive a redeploy.
- `LESSONS_PER_DAY` and `LESSONS_PER_VISITOR`, which cap how much Gemini usage visitors can cause. Each new lesson takes two Gemini requests, one to write it and one to fact-check its diagrams, or up to four if a diagram has to be redrawn. Opening a saved lesson doesn't count. Counts are kept in memory, so they reset on restart and apply to a single server.

## What's inside

- React, TypeScript, Vite, Tailwind CSS, React Router, Motion, Lucide, and Zustand.
- Eight built-in lessons, each with its own diagrams and examples at three levels. Four are featured on the home page: the internet, machine learning, binary search, and the solar system.
- Step-by-step diagrams in 16 forms (cycles, forces, maps, graphs and more), picked to match how each idea works. See `src/lib/diagrams.ts`.
- Interactive difficulty and length controls, quizzes, examples, and related-topic navigation.
- Search for a built-in topic or ask any other question.
- Bookmarks, recent learning history, and theme preference persist in local storage.
- The AI prompt and key stay on the server, so credentials never reach the browser.
- Generated lessons are saved in local storage and on the server, so a repeated topic opens without another Gemini request.
- Unknown topics are written by Gemini through the API in `server/`, which development and production share. Add a server-only `AI_API_KEY` to `.env.local`; never add this key to React code or commit it.
