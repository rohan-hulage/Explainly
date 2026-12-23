# Explainly

An interactive learning companion that turns curious questions into approachable explanations, useful analogies, interactive visualizations, and quick knowledge checks.

## Get started

```bash
npm install
npm run dev
```

Run the checks with `npm run build`, `npm run lint` and `npm test`.

## Deploy

### Render

`render.yaml` holds the setup: build and start commands, health check, limits and a 1 GB disk for saved lessons. It uses a paid plan, because Render's free plan can't use a disk.

1. In the Render dashboard, choose **New > Blueprint** and connect this repository.
2. Paste your Gemini key when Render asks for `AI_API_KEY`.
3. Review the cost, then approve. Every later push to `main` deploys automatically if the tests pass.

To try the free plan, set `plan: free` and remove `disk` and `CACHE_DIR`. Saved lessons are then lost whenever the app restarts.

### Any other host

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
- `LESSONS_PER_DAY` and `LESSONS_PER_VISITOR`, which cap how much Gemini usage visitors can cause. Opening a saved lesson doesn't count. Counts are kept in memory, so they reset on restart and apply to a single server.

## What's inside

- React, TypeScript, Vite, Tailwind CSS, React Router, Motion, Lucide, Recharts-ready charting, and Zustand.
- Four complete demo lessons: the internet, machine learning, binary search, and the solar system.
- Step-by-step diagrams in 16 forms (cycles, forces, maps, graphs and more), picked to match how each idea works. See `src/lib/diagrams.ts`.
- Interactive difficulty and length controls, quizzes, examples, and related-topic navigation.
- Search for a demo topic or any other question to see the structured mock-AI experience.
- Bookmarks, recent learning history, and theme preference persist in local storage.
- The AI prompt and key stay on the server, so credentials never reach the browser.
- Generated and demo topics are cached by normalized slug in local storage, so a repeated topic loads instantly without another mock generation.
- Unknown topics are written by Gemini through the API in `server/`, which development and production share. Add a server-only `AI_API_KEY` to `.env.local`; never add this key to React code or commit it.
