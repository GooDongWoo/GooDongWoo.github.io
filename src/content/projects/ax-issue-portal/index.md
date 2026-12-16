---
title: "AX Issue Portal"
summary: "Full-stack TypeScript/Next.js issue intake portal triggering downstream Python AI automation pipelines via HMAC-SHA256 signed Webhooks and Human-in-the-Loop approvals."
date: "2026-12-13"
draft: false
tags:
  - TypeScript
  - Next.js
  - Node.js
  - Prisma
  - SQLite
  - Webhooks
repoUrl: "https://github.com/GooDongWoo/ax-issue-portal"
---

A generic, full-stack **TypeScript + Node.js (Next.js App Router)** issue intake portal built to connect structured operator/requester issue submissions to downstream **Python AI automation pipelines** via authenticated bidirectional webhooks and explicit Human-in-the-Loop approval gates.

### Architecture Highlights

- **Structured Issue Intake & Dashboard**: Issue board with status filter tabs, Pending Approval badges, and structured intake forms.
- **Outbox-Lite HMAC-SHA256 Webhook Dispatcher**: Signs outbound `issue.created` and `issue.approved` payloads with HMAC-SHA256 and logs full request/response delivery traces in `/webhooks`.
- **Inbound AI Callback & Approval API**: Receives asynchronous AI analysis summaries and proposals back from Python workers before operator approval.
- **Domain-Isolated Config**: All taxonomies (categories, target modules, priorities, prefixes) are isolated in `src/config/domain.ts` for easy reuse across organizations.
