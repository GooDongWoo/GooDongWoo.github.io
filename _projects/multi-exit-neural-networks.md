---
layout: project
title: Multi-Exit 신경망 연구 (MEF & Dynamic Ensemble)
title_en: Adaptive Multi-Exit Neural Networks (MEF & Dynamic Ensemble)
subtitle: 경희대학교 WIN-Lab 학부연구생 · J-KICS (SCOPUS) 공동 1저자 · SSRN 제1저자
category: Academic Research · Edge AI
period: 2023.08 – 2025.02
description: 변동하는 연산 자원에 적응하는 Multi-Exit Faster R-CNN(지연시간 50%+ 감소, J-KICS 게재)과 엔트로피 기반 동적 앙상블(CIFAR-100 +1.66%p, WebDataset+DDP 학습 10배 가속)을 연구·구현했습니다.
tags:
- PyTorch
- Faster R-CNN / ViT
- Lyapunov Optimization
- WebDataset & DDP
- J-KICS (SCOPUS)
external_url: https://doi.org/10.7840/kics.2025.50.2.234
external_label: J-KICS 논문 (DOI)
updated_at: '2026-12-14'
summary_en: Conducted two consecutive research studies on Multi-Exit Neural Networks at Kyung Hee University WIN-Lab. First, co-first-authored a J-KICS (SCOPUS) paper applying Lyapunov Optimization to Multi-Exit Faster R-CNN, cutting inference latency by over 50% under fluctuating GPU clock constraints. Second, developed entropy-guided dynamic ensembling with Matrix/Temperature Scaling calibration (+1.66%p CIFAR-100, +0.61%p ImageNet-1K) and accelerated ImageNet training 10x via WebDataset + DDP.
---

<!-- AUTO-GENERATED from Obsidian career_master.yml — DO NOT EDIT DIRECTLY. -->

## 1. 문제 정의와 배경

- **연구 1 (MEF)**: 엣지·IoT 기기에서는 배터리·발열·백그라운드 부하로 가용 연산 자원이 수시로 변하지만, 기존 단일 출구 객체 탐지 모델은 항상 최대 연산을 수행해 지연시간 폭증을 피하기 어려웠습니다.
- **연구 2 (Dynamic Ensemble)**: 기존 다중 출구 신경망은 조기 출구에서 이미 계산한 특징과 예측 결과를 버리고 단일 출구 출력만 사용하는 낭비가 있었고, 11개 출구의 모든 조합(`2^11`)을 탐색하는 것은 현실적으로 불가능했습니다.
- **인프라 병목**: 대규모 ImageNet-1K 실험 중 GPU 사용률이 배치마다 0%대로 떨어지는 I/O 스타베이션(Starvation)이 발생해 실험 반복 속도가 심각하게 저하되었습니다.

## 2. 설계 선택과 트레이드오프

- **랴프노프 최적화 기반 동적 출구 선택 (MEF)**: Faster R-CNN 백본(ResNet-101)에 다중 조기 출구를 배치하고, 가상 큐(Virtual Queue)와 Drift-Plus-Penalty 프레임워크로 현재 자원 상태와 큐 백로그에 맞는 최적 출구를 실시간 선택했습니다.
- **엔트로피 기반 동적 앙상블 + 캘리브레이션**: 각 조기 출구가 특정 클래스에 특화되어 있음을 히트맵으로 확인하고, Matrix/Temperature Scaling으로 신뢰도를 보정한 뒤 엔트로피가 낮은(확신도가 높은) 출구들만 선택적으로 결합했습니다.
- **데이터 파이프라인 재설계 (Arrow → WebDataset + DDP)**: NVIDIA API로 실시간 GPU 사용률을 계측해 랜덤 액세스 I/O 병목을 규명하고, 순차 스트리밍 샤딩(`WebDataset`)과 분산 학습(`DDP`)으로 교체했습니다.

## 3. 아키텍처 개요

```text
[ Input Image ] ──▶ [ Backbone Layer 1..k ] ──▶ Exit 0 (Early) ──┐
                              │                                   ├──▶ [ Lyapunov / Entropy Selector ]
                              ▼                                   │      • MEF: 자원·큐 기반 최적 출구 선택
                    [ Backbone Layer k..N ] ──▶ Exit 1..M (Deep) ─┘      • Ensemble: 고신뢰 출구 동적 결합
                                                                                   │
                                                                                   ▼
                                                                     [ Adaptive Prediction Output ]
```

## 4. 검증 및 결과

- **J-KICS (SCOPUS) 정식 게재 (2025.02, 공동 1저자)**: PASCAL VOC 2007 기준 출구 0 mAP 63.81%, 출구 1 mAP 70.07% 달성 및 GPU 클럭 제한 자원 변동 환경에서 **지연시간 50% 이상 감소** 입증.
- **학부연구생 학술제 최우수 포스터상 (2024.12)**: 연구 성과 포스터 발표 최우수상 수상.
- **동적 앙상블 정확도 개선 및 학습 10배 가속 (SSRN, 2025.01)**: 정적 앙상블 대비 높은 연산 효율을 유지하며 **CIFAR-100 +1.66%p**, **ImageNet-1K +0.61%p** 향상, WebDataset+DDP 전환으로 **학습 속도 10배 개선**.

## 5. 회고 및 확장 방향

- 알고리즘 수식 설계만큼이나 **GPU 사용률 프로파일링과 데이터 파이프라인 병목 해결**이 실제 연구 속도와 실험 완성도를 좌우한다는 점을 직접 체감했습니다.
- 자원 제약과 불확실성을 정량화해 동적으로 경로를 선택하는 사고방식은 이후 AI 에이전트의 폴백·검증 루프 설계에도 그대로 이어졌습니다.
