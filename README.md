# Dawei Fu’s website

An Astro static site with a restrained teal palette, hosted on GitHub Pages.

## Development

Use Node.js 22. Run `npm ci`, then `npm run dev`. Run `npm run check` and
`npm run build` before publishing. `npm run preview` serves the production build.

- `src/pages/`: home, writing, conferences, leaderboards, RSS and compatibility routes.
- `src/layouts/`, `src/styles/`: shared presentation.
- `src/content/posts/`: Markdown or MDX posts.
- `data/dashboards.json`: last successful snapshots; the single source of dashboard data.
- `scripts/update_dashboards.py`: Python fetchers (requires PyYAML 6.0.3).
- `public/`: static files, including `/resume.pdf`.

## Writing

Create `src/content/posts/my-first-post.md`:

```markdown
---
title: My first post
description: A short summary.
date: 2026-12-09
draft: false
---

## Introduction

Write here. Math uses $...$ or $$...$$; fenced code blocks support highlighting.
```

Posts appear at `/blog/my-first-post/`. Drafts are excluded from pages and RSS.
The home page displays recent posts when any are published. No sample posts are
published. Fonts are bundled locally; Chinese text uses available local fonts.

## Publishing and data updates

The **Build and deploy website** workflow builds on pushes to `master`, manual
runs, and every six hours. GitHub Pages must use **GitHub Actions** as its source.
It deploys `dist/` as a Pages artifact; generated HTML is not committed.

Scheduled and manual runs refresh snapshots, build and check the site, commit
updated JSON, and deploy in the same workflow. They do not depend on a bot commit
triggering another workflow. Fetch failures keep the previous source snapshot.
Source version and fetch timestamps remain visible, including stale-data notices.

Conference deadlines come from CCF Deadlines. Artificial Analysis uses its public
leaderboard; Arena uses a public text rendering service; LiveBench uses its public
category CSV and model directory, using its published category weights. Upstream format changes can interrupt refreshes.
The company filter selects the highest score per known organization in each board;
unknown organizations are omitted from that filtered view.

The initial dashboard content is generated as HTML. JavaScript enhances tabs,
pagination, company filtering, theme selection, and deadline status. Existing URLs
`/ai-conference-due/`, `/llm-evaluation/`, `/resume.pdf`, `/index.xml`, `/sitemap.xml`
and `/page/1/` remain available.

Refresh metadata records each source's latest attempt separately from its last
successful snapshot. Pages show a failure notice when a source cannot refresh.
A scheduled/manual workflow deploys available data first, then marks refresh
health as failed if any source failed; a green build alone is not proof of fresh
data. Run `python -m unittest discover -s tests -p 'test_*.py'` for parser and
snapshot fallback regression checks.

## Languages

Chinese is the default language (付大为). The header's 中文 / English selector highlights the current language, switches
all site interface text and remembers the choice in local storage. English uses
Dawei Fu. Existing URLs remain unchanged. Without JavaScript the site is readable
in Chinese. Article content and model/conference proper names retain their original
language. Shared bilingual text uses `src/components/T.astro`; dynamic controls
listen for `languagechange`. Run `npx playwright test` for browser checks.
