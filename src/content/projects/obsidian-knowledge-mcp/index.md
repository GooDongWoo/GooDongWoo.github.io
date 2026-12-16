---
title: "Obsidian Knowledge MCP"
summary: "Local-first, privacy-preserving MCP server with Single HTTP Daemon + Stdio Proxy architecture and Qdrant hybrid RAG (BGE-m3-ko + BM25 + RRF + Cross-Encoder Reranker)."
date: "2026-12-08"
draft: false
tags:
  - Python
  - FastMCP
  - Qdrant
  - Hybrid RAG
  - PyTorch
  - SQLite
repoUrl: "https://github.com/GooDongWoo/obsidian-knowledge-mcp"
---

A **local-first, privacy-preserving Model Context Protocol (MCP) server** designed for personal Obsidian Vaults. It provides hybrid dense/sparse retrieval with Korean-optimized cross-encoder re-ranking across Markdown, TXT, and text-extractable PDFs without sending personal notes to third-party cloud APIs.

### Engineering Problem

When multiple AI agents (Codex, Claude Code, Antigravity) run simultaneously under standard MCP `stdio`, each client launches its own Python worker and duplicates multi-gigabyte embedding/reranker models in RAM and VRAM—saturating consumer GPUs and causing system freezes.

### Key Architectural Decisions

- **Single HTTP Daemon + Lightweight Stdio Proxy**: One shared background service (`FastMCP`, Streamable HTTP at `127.0.0.1:28765/mcp`) hosts the embedding and reranking models, while each AI client connects via a lightweight `stdio` protocol proxy without importing heavy ML libraries.
- **Hybrid Retrieval + Cross-Encoder Re-ranking**: Combines `dragonkue/BGE-m3-ko` dense vectors (1024-d), Qdrant sparse BM25 search, Reciprocal Rank Fusion (RRF), and `dragonkue/bge-reranker-v2-m3-ko`.
- **5-Layer Resource Guardrails**: CPU thread clamping, batched embedding/reranking, chunked Qdrant upserts, configurable file-size ceilings, and SQLite sync manifests for incremental indexing.
