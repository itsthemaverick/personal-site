---
title: "Deepreach Engine"
subtitle: "Evidence-Backed Corporate Sponsor Discovery"
link: "https://github.com/itsthemaverick/Deepreach-Engine"
sourceRepository: "https://github.com/itsthemaverick/Deepreach-Engine"
featured: true
priority: 2
date: "2026-09-01"
endDate: "2026-11-01"
tech:
  - "Python"
  - "FastAPI"
  - "React"
  - "Vite"
  - "Tailwind CSS"
  - "SQLite"
  - "SearXNG"
status: "shipped"
problem: "Student events and organizations searching for corporate sponsors face either costly enterprise databases or noisy web searches with unverified claims."
solution: "An open-source, deterministic discovery engine that queries public registers and web sources to compile structured company profiles backed by verbatim source citations."
contribution: "Built the multi-stage asynchronous FastAPI discovery pipeline, rule-based extractors, deduplication engine, SSE event stream, and React frontend."
decisions: "Deliberately excluded LLMs and generative summaries to prevent fabricated claims; implemented PSL domain canonicalization and RapidFuzz ambiguity checks for deduplication; surfaced conflicting source records side-by-side instead of silently averaging."
results: "End-to-end 5-stage pipeline across 9 public sources with source provenance tracking, backed by 35 backend pytest cases and 4 frontend Vitest behavioral specs."
---

Open-source, evidence-backed corporate sponsor discovery engine built without LLMs. Uses deterministic extraction pipelines, multi-pass deduplication, and source provenance across FastAPI and React.
