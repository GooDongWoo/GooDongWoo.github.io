---
layout: project
title: Edge-Cloud Hybrid AGV 제어 시스템
title_en: Edge-Cloud Hybrid AGV Control System
subtitle: SSAFY 임베디드 트랙 프로젝트 · 시스템 아키텍처 & 서버/AGV 연동 개발
category: Systems & Embedded · IoT
period: 2025.04 – 2025.05
description: 실시간 주행·센서 제어는 Raspberry Pi 엣지에서, 다중 차량 관제와 상태 수집은 AWS EC2 C++ 중앙 서버에서 처리하는 하이브리드 IoT 아키텍처를 설계·구현해 SSAFY 1학기 성적 우수상(3위)을 수상했습니다.
tags:
- C++
- Raspberry Pi
- AWS EC2
- MQTT / Sockets
- Multiprocessing
external_url: https://github.com/GooDongWoo/AGVproject
external_label: GitHub 저장소
updated_at: '2026-12-14'
summary_en: Designed the end-to-end architecture and communication backbone for a multi-AGV (Automated Guided Vehicle) control system during SSAFY's Embedded Software Track. Split deterministic real-time sensing and line-tracing onto Raspberry Pi edge nodes communicating over MQTT, while offloading centralized multi-vehicle state monitoring to a C++ socket server on AWS EC2. Contributed to earning the SSAFY 1st Semester Embedded Track Academic Excellence Award (3rd Place).
---

<!-- AUTO-GENERATED from Obsidian career_master.yml — DO NOT EDIT DIRECTLY. -->

## 1. 문제 정의와 배경

- 다중 무인 운반차(AGV)를 클라우드에서만 직접 제어하면 네트워크 지터·지연으로 인해 라인트레이싱과 장애물 회피 같은 실시간 제어가 불안정해집니다.
- 반대로 모든 로직을 차량 단일 보드에만 두면 여러 대의 주행 상태·배터리·작업 이력을 중앙에서 통합 관제하고 명령을 내려보내기 어렵습니다.

## 2. 설계 선택과 트레이드오프

- **실시간 제어(Edge) vs 통합 관제(Cloud) 책임 분리**: 밀리초 단위 반응이 필요한 라인트레이싱·센서 처리·모터 제어는 차량과 Raspberry Pi 엣지 계층에 배치하고, 다중 차량 상태 집계·원격 명령·로그 적재는 AWS EC2 중앙 서버로 분리했습니다.
- **프로토콜 계층화 (MQTT + C++ Socket)**: AGV와 엣지 서버 사이는 경량 Pub/Sub(MQTT)으로 연결하고, 엣지 서버 내부에서는 멀티프로세싱으로 로컬 제어 루프와 클라우드 소켓 통신이 서로 블로킹되지 않도록 격리했습니다.
- **C++ 중앙 관제 서버**: AWS EC2 상에서 C++ 소켓 서버를 구축해 다중 엣지 연결을 수용하고, 주행 이력 및 상태 데이터를 데이터베이스(Firebase/MySQL)와 대시보드로 연동했습니다.

## 3. 아키텍처 개요

```text
[ AGV 차량 (라인트레이싱 · 센서 · 모터 제어) ]
               │  MQTT (저지연 로컬 Pub/Sub)
               ▼
[ Raspberry Pi 엣지 서버 (Multiprocessing: 제어/통신 격리) ]
               │  TCP Socket (양방향 텔레메트리 · 원격 명령)
               ▼
[ AWS EC2 C++ 중앙 관제 서버 ] ──▶ [ 상태 DB / 관제 대시보드 ]
```

## 4. 검증 및 결과

- **실시간성·확장성 양립 검증**: 엣지 제어 안정성을 유지하면서도 AWS 중앙 서버에서 다중 AGV의 위치·상태를 실시간 모니터링하고 원격 제어하는 하이브리드 파이프라인을 시연·완료했습니다.
- **SSAFY 1학기 임베디드반 성적 우수상 (3위)**: 임베디드 트랙 1학기 교육 및 프로젝트 종합 성과로 성적 우수상(3위)을 수상했습니다.

## 5. 회고 및 확장 방향

- 실시간 제약이 있는 하드웨어 제어와 네트워크 기반 중앙 관제를 한 프로세스/계층에 섞지 않고 경계와 프로토콜을 명확히 나누는 설계가 시스템 안정성의 출발점임을 배웠습니다.
