---
layout: project
title: 의료기기 검증 자동화 & CLI 기반 AI 디버깅 루프
title_en: Medical Device Verification Automation & CLI-Driven AI Debugging Loop
subtitle: 삼성메디슨 현업 · 단독 설계 및 구현 (보안상 내부 명칭 일반화)
category: Industry · AI Agent & Verification
period: 2025.07 – Present
description: GUI에 묶여 있던 진단·검증 기능을 CLI와 구조화된 출력으로 전환하고, 골든 스냅샷 회귀 검증·AI 디버깅 루프를 결합해 대표 디버깅 소요 시간을 3시간 이상에서 약 10분으로 단축했습니다.
tags:
- C# / .NET
- Python
- CLI Architecture
- AI Agent Loop
- Regression Testing
external_url: ''
external_label: ''
updated_at: '2026-12-14'
summary_en: Refactored legacy GUI-dependent medical-device diagnostic tools into scriptable CLI interfaces with structured text outputs and explicit completion checks. By encoding domain state-transition rules and golden-snapshot regression diffs into an AI debugging loop, representative issue diagnosis dropped from 3+ hours to ~10 minutes. Also resolved bulk script-generation bottlenecks (34s to 7s) and introduced automated static analysis guards for constrained legacy runtimes.
---

<!-- AUTO-GENERATED from Obsidian career_master.yml — DO NOT EDIT DIRECTLY. -->

## 1. 문제 정의와 배경

- 의료 진단기기 소프트웨어 검증은 프로브·모드·주파수·파라미터 조합이 방대하고, 동일 값도 실행 순서에 따라 결과가 달라지는 이벤트 기반 상태 전이 구조를 갖습니다.
- 기존 진단 도구는 데스크톱 GUI 버튼 조작 중심이어서, AI가 검증을 보조하려면 반복적인 화면 캡처와 비전 모델 추론에 의존해야 했고 실패 원인·반환 데이터를 안정적으로 판별하기 어려웠습니다.
- 코드 수정 후 하위호환성 회귀를 자동으로 검증할 기준선과, 레거시 Python 스크립트 계층의 정적 타입 검사 체계도 부족한 상태였습니다.

## 2. 설계 선택과 트레이드오프

- **GUI 모사 대신 CLI 인터페이스화**: 화면을 클릭하는 대신 핵심 진단·수집·캡처 기능을 CLI 명령으로 노출해, 성공 여부뿐 아니라 상태 변화·반환 데이터·기대값 대비 차이를 텍스트로 구조화해 반환하도록 설계했습니다.
- **도구 호출 성공 ≠ 작업 완료**: 이벤트 시퀀스와 모드 전이 전제조건을 스킬 지침으로 분리하고, 목표 모드 진입과 기대 출력 일치가 확인될 때만 완료로 판정하며 실패 시 로그 기록 후 안전 정지·폴백하도록 구성했습니다.
- **골든 스냅샷 회귀 검증**: 코드 리팩터링 전 정상 출력을 기준 스냅샷으로 저장하고, 수정 후 동일 조건 재실행 결과의 diff를 자동 대조해 의도치 않은 회귀를 즉시 포착했습니다.
- **병목 프로파일링 & 정적 분석 방어**: 대량 스크립트 생성의 반복 파일 `open`과 `copy.deepcopy()`를 버퍼링 및 얕은 복사(Prototype clone)로 교체했고, 비표준 `eval()` 프록시 런타임에서 깨지는 상대 임포트를 Pyright/Ruff + 정규표현식 사전 검증으로 차단했습니다.

## 3. 아키텍처 개요

```text
[ 자연어 디버깅·검증 요청 ]
             │
             ▼
[ AI Agent + 도메인 스킬 지침 ] (이벤트 시퀀스 · 상태 전이 규칙 · 폴백 정책)
             │  PowerShell / CLI 명령 선택
             ▼
[ CLI 인터페이스화된 진단 미들웨어 (C# / Python) ] ◀── TCP ──▶ [ 진단 대상 모듈 ]
             │  구조화된 반환값 · 오류 로그 · 상태 diff
             ▼
[ 완료 조건 검증 & 골든 스냅샷 Diff ] ──(불일치 시)──▶ [ 로그 기반 코드 경로 추적 & 재시도/중단 ]
```

## 4. 검증 및 결과

- **디버깅·테스트 시간 단축**: 기존 3시간 이상 소요되던 일부 대표 디버깅·재현 작업을 약 **10분 이내** 원인 파악 및 검증 완료 수준으로 단축했습니다.
- **대량 스크립트 생성 성능 4.8배 개선**: 동일 10,240건 이벤트 스크립트 생성 기준 소요 시간을 약 **34초 → 13초(I/O 개선) → 7초(deepcopy 제거)**로 단축했습니다.
- **회귀 안전망 확보**: GUI 캡처·비전 추론 비용 없이 텍스트 증거 기반으로 테스트 상태를 검증하고, 레거시 리팩터링 시 출력 동등성을 반복 확인할 수 있는 기반을 마련했습니다.

## 5. 회고 및 확장 방향

- 현업 AX의 핵심은 AI에 더 많은 권한을 주는 것이 아니라, **기존 소프트웨어를 AI가 결정론적으로 호출하고 결과를 검증할 수 있는 인터페이스(CLI·구조화된 출력·완료 기준)로 재설계**하는 데 있습니다.
- 향후에는 소프트웨어 로직 오류와 장비 환경·세팅값 오류를 즉시 분리 진단할 수 있도록 CLI 반환값에 장비 상태 스냅샷을 함께 포함하고, 권한·네트워크가 격리된 샌드박스 실행 구조로 확장할 계획입니다.
