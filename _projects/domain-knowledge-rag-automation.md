---
layout: project
title: 도메인 지식 하이브리드 RAG & 유사 이슈 자동화
title_en: Domain Knowledge Hybrid RAG & Similar Issue Detection Pipeline
subtitle: 삼성메디슨 현업 · 단독 설계 및 구축 (보안상 내부 명칭 일반화)
category: Industry · RAG & Issue Automation
period: 2026.03 – Present
description: 분산된 현업 문서와 이슈 이력을 정제·증분 색인하고 키워드·벡터 하이브리드 검색과 리랭킹을 결합해, 오류 원인·담당자·유사 과거 사례를 자동 탐색·알림하는 지식 파이프라인을 구축했습니다.
tags:
- Python
- Qdrant / ChromaDB
- Hybrid Search & Reranking
- Incremental Pipeline
- LLM Automation
external_url: ''
external_label: ''
updated_at: '2026-12-14'
summary_en: Built an internal engineering knowledge retrieval and bug-triage automation pipeline from scratch over ~10MB of fragmented PDF, Excel, wiki, and issue-tracker records. Combined keyword and dense vector search with reranking, evolved the storage layer from ChromaDB to a Qdrant-backed wiki with daily incremental updates, and added an LLM-filtered similar-issue alert loop. Enabled engineers to surface root causes, owners, and historical workarounds immediately when new defects appear.
---

<!-- AUTO-GENERATED from Obsidian career_master.yml — DO NOT EDIT DIRECTLY. -->

## 1. 문제 정의와 배경

- 현업 디버깅 과정에서 필요한 정보는 사내 위키, 메일, 이슈 트래커, PDF/Excel 명세, 개인 트러블슈팅 메모에 흩어져 있었고, 세팅 충돌이나 도메인 제약 같은 암묵지는 구두 협업에 크게 의존했습니다.
- 새 이슈가 등록될 때마다 과거 동일·유사 장애와 재현 시퀀스를 수동으로 뒤져야 했고, 키워드 검색만으로는 증상 표현이 다른 과거 사례를 놓치기 쉬웠습니다.
- 초기 벡터 DB PoC 단계에서는 전체 문서를 매번 다시 처리해야 하는 비효율과 최신 이슈·메일 반영 지연 문제가 있었습니다.

## 2. 설계 선택과 트레이드오프

- **원문 무작정 적재 대신 AI 정제 + 구조화**: PDF·Excel 원문을 그대로 넣지 않고 오류 원인·담당 영역·수정 방향이 드러나도록 정제한 뒤 청킹해 검색 노이즈를 줄였습니다.
- **하이브리드 검색 + 리랭킹**: 오류 코드·모듈명처럼 정확 매칭이 중요한 질의(키워드)와 자연어 증상 질의(벡터)를 가중 결합한 뒤 리랭커로 상위 근거 정밀도를 끌어올렸습니다.
- **ChromaDB PoC → Qdrant 업무 위키 + 일일 증분 갱신**: 개인 사이드 프로젝트로 선행 검증한 Qdrant 아키텍처를 현업에 이식하고, 매일 정시 스케줄러로 신규 메일·이슈·대화 기록에서 새로 도출된 트러블슈팅 지식을 증분 반영하도록 확장했습니다.
- **2단계 유사 이슈 알림(Vector Top-5 → LLM 재검토)**: 신규 이슈 감지 시 벡터 검색으로 상위 5건 후보를 뽑고, LLM이 실제 유사성·재현 절차·해결 근거를 검증해 유의미한 경우에만 이메일 알림을 보내 오탐 피로도를 줄였습니다.

## 3. 아키텍처 개요

```text
[ 분산 문서 · 이슈 트래커 · 트러블슈팅 기록 ]
               │  일일 증분 수집 & AI 정제 · 청킹
               ▼
[ Qdrant / Vector DB (키워드 + Dense 벡터) ]
         ┌─────┴──────────────────────┐
         ▼                            ▼
[ 자연어 도메인 지식 질의 ]     [ 신규 이슈 폴링 감시 ]
(Hybrid + Reranker + 스킬)     (Vector Top-5 → LLM 유사도 검증)
         │                            │
         ▼                            ▼
[ 원인 · 담당자 · 수정 포인트 ]  [ 유의미한 사례만 이메일 알림 ]
```

## 4. 검증 및 결과

- **지식 탐색과 디버깅 가속**: 파트장·사수의 실제 질의 피드백을 반영해 반복 개선했으며, 기존 브레이크포인트 디버깅으로 수 시간이 걸리던 다중 주파수 설정 이슈에서 과거 히스토리·도메인 규칙을 결합해 수정 포인트를 빠르게 도출하는 효과를 확인했습니다.
- **선제적 이슈 대응**: 신규 이슈 등록 직후 과거 유사 사례와 재현 시퀀스가 메일로 전달되어, 초기 분석 착수 전 과거 해결 경험을 놓치는 문제를 줄였습니다.
- **아키텍처 선순환**: 현업 RAG의 증분 갱신·검색 품질 한계를 개인 오픈소스(`Obsidian Knowledge MCP`)로 깊이 연구·검증한 뒤 다시 현업 지식 위키에 역적용했습니다.

## 5. 회고 및 확장 방향

- RAG의 품질은 LLM 프롬프트보다 **원문 정제, 청킹 단위, 증분 갱신 주기, 그리고 검색 실패 시 오탐을 걸러내는 2단계 검증**에서 결정됩니다.
- 보안 레벨과 메타데이터 필터링은 검색 결과를 만든 뒤 후처리로 가리는 것이 아니라, 후보 생성 전 Pre-filtering으로 강제해야 안전합니다.
