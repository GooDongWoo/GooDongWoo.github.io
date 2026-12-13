---
layout: project
title: Obsidian Knowledge MCP
title_en: Obsidian Knowledge MCP — Local Hybrid RAG Daemon
subtitle: 개인 오픈소스 프로젝트 · 설계 및 구현
category: Open Source · MCP & Hybrid RAG
period: 2026.09 – Present
description: 다중 AI 에이전트(Codex·Claude Code·Antigravity)가 VRAM 중복 로딩 없이 로컬 지식 저장소를 하이브리드 RAG로 검색하도록 Single HTTP Daemon + 15MB 경량 Stdio 프록시와 5중 리소스 가드레일을 구현했습니다.
tags:
- Python
- FastMCP / MCP
- Qdrant
- BGE-m3-ko & Reranker
- SQLite
- Streamable HTTP
external_url: https://github.com/GooDongWoo/obsidian-knowledge-mcp
external_label: GitHub 저장소
updated_at: '2026-12-14'
summary_en: Designed and open-sourced a local hybrid RAG MCP server that allows multiple AI agents (Codex, Claude Code, Antigravity) to query a personal Obsidian knowledge vault without duplicating heavy ML models in memory. Separated a ~15MB zero-ML stdio proxy from a shared FastMCP Streamable HTTP daemon serving Qdrant Dense (BGE-m3-ko) + BM25 + RRF + Cross-Encoder reranking with CUDA-to-CPU-to-RRF fallback. Added 5-layer resource guardrails, SQLite incremental indexing, and structure-aware Markdown chunking that keeps code blocks and footer links as line-range pointers.
---

<!-- AUTO-GENERATED from Obsidian career_master.yml — DO NOT EDIT DIRECTLY. -->

## 1. 문제 정의와 배경

- Codex, Claude Code, Antigravity 등 여러 AI 에이전트를 동시에 띄울 때, 각 에이전트가 stdio MCP 서버 프로세스를 별도로 실행하면 한국어 임베딩·리랭커 모델이 프로세스 수만큼 중복 로딩되어 VRAM 고갈과 시스템 프리징이 발생했습니다.
- 단순 마크다운 청킹은 긴 코드 블록이나 하단 연관 문서 링크 목록을 임베딩에 섞어 검색 노이즈를 유발했고, 리랭커 CUDA 초기화 실패 시 전체 검색이 중단되는 취약점이 있었습니다.

## 2. 설계 선택과 트레이드오프

- **Single HTTP Daemon + Zero-ML Stdio Proxy**: 프록시(`proxy.py`)는 PyTorch·ONNX 등 무거운 ML 라이브러리를 전혀 임포트하지 않아 ~15MB 메모리로 즉시 기동되며, 요청 직전 `<10ms` 헬스체크로 공유 HTTP 데몬 생존을 확인하고 비정상 종료 시 자동 재기동합니다.
- **이중 인터페이스 (Streamable HTTP MCP + JSON REST CLI)**: MCP 클라이언트는 `/mcp` Streamable HTTP로, MCP 미등록 환경이나 쉘 에이전트는 표준 라이브러리 기반 CLI(`knowledge-mcp find|status|sync`)로 동일 데몬을 공유합니다.
- **하이브리드 검색 & 3단계 폴백**: `dragonkue/BGE-m3-ko`(Dense)와 Qdrant Native BM25(Sparse)를 RRF로 결합한 뒤 `bge-reranker-v2-m3-ko`로 교차 인코딩합니다. CUDA 실패 시 CPU로 1회 재시도하고, 리랭커 장애 시에도 RRF 순위를 100% 보존하며 상태 메타데이터(`rerank_applied`, `rerank_error`)를 투명하게 반환합니다.
- **마크다운 청킹 v2 & 5중 리소스 가드레일**: 임베딩 입력에서 펜스 코드 블록과 하단 연관 문서 섹션을 분리해 `code_blocks`/`related_links_lines` 줄 포인터로만 전달하고, 데몬 메모리·동시성·스레드·배치 크기를 5중 상한으로 제어했습니다.

## 3. 아키텍처 개요

```text
[ Codex / Claude / Antigravity ]      [ Shell / CLI Agent ]
           │ stdio                             │ REST JSON
           ▼                                   ▼
[ Zero-ML Stdio Proxy (~15MB) ]     [ Stdlib HTTP Client ]
           │ Streamable HTTP (/mcp)            │
           └────────────────┬──────────────────┘
                            ▼
[ Single HTTP Daemon (127.0.0.1:28765, HostOriginGuard) ]
   ├── BGE-m3-ko (Dense) + BM25 (Sparse) + RRF Fusion
   ├── bge-reranker-v2-m3-ko (CUDA → CPU → RRF Fallback)
   └── 5-Layer Resource Guardrails + SQLite Sync Manifest
                            │
                            ▼
            [ Local Qdrant Vector & Sparse DB ]
```

## 4. 검증 및 결과

- **다중 에이전트 동시 실행 안정화**: 프록시 프로세스를 ~15MB 수준으로 억제하고 모델 메모리를 단일 데몬으로 공유해, 다중 에이전트 동시 사용 시의 VRAM 중복 점유와 프리징을 해소했습니다.
- **검색 정밀도와 투명성 확보**: 제목·헤딩 문맥(`embedding_text`)을 리랭커까지 일관 재사용하고 코드/링크 노이즈를 분리해 실제 볼트 검색 품질을 높였으며, 모든 응답에 폴백 상태 메타데이터를 노출해 디버깅 가능성을 확보했습니다.
- **오픈소스 공개 및 실무 역적용**: GitHub에 오픈소스로 공개했으며, 여기서 검증한 Qdrant 하이브리드 RAG와 증분 색인 구조를 현업 업무 지식 위키 구축에도 적용했습니다.

## 5. 회고 및 확장 방향

- 로컬 AI 시스템에서 '기능 동작'만큼 중요한 것은 **프로세스 생명주기, 메모리 상한, 폴백 투명성, 그리고 프리징 방지 가드레일**입니다.
- MCP를 단순 툴 래퍼가 아니라 프로토콜 전송 계층(stdio vs Streamable HTTP)과 데몬 수명 관리를 포함하는 미니 분산 시스템으로 설계해야 실사용 신뢰성을 얻을 수 있음을 체감했습니다.
