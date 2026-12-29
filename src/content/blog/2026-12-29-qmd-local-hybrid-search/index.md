---
title: 'QMD: 선택 기준'
summary: 로컬 마크다운 지식 검색에서 단일 어휘·벡터 검색 대신 로컬 재정렬을 포함한 하이브리드 검색 엔진을 언제 선택해야 할까?
date: '2026-12-29'
tags:
- QMD
- Hybrid-Search
- SQLite
- MCP
- Local-First
draft: true
---

## 언제 로컬 하이브리드 검색을 선택할까?

로컬 마크다운 문서가 늘어날수록 키워드 매칭과 의미 기반 탐색 중 무엇을 선택할까? 여기서 QMD가 어떤 구조와 선택 기준을 제시하는지 살펴보자.

문서에 따르면 QMD는 BM25 전문 검색, 벡터 의미 검색, LLM 재정렬을 결합해 `node-llama-cpp`와 GGUF 모델로 로컬에서 실행하는 검색 엔진이다 [E1](https://github.com/tobi/qmd). 원문은 인덱스 스키마에 FTS5 전문 색인(`documents_fts`), 임베딩 청크(`content_vectors`), 컬렉션별 파티션 매핑(`vector_collection_ids`, `vector_rows`), `sqlite-vec` 벡터 인덱스(`vectors_by_collection`), 질의 확장과 재정렬 응답을 담는 `llm_cache`를 함께 둔다고 설명한다 [E8](https://github.com/tobi/qmd). 문서에 따르면 컬렉션과 경로에 설명용 메타데이터 컨텍스트를 붙여 검색이 문서의 맥락을 이해하도록 도울 수 있다 [E14](https://github.com/tobi/qmd).

## 작동 원리

먼저 질의가 색인과 재정렬 파이프라인을 통과하는 흐름을 정리해 보자.

문서에 따르면 QMD의 질의 확장·이중 백엔드·RRF 융합·교차 인코더 재정렬 및 저장 계층의 연결 흐름은 다음과 같다 [E1](https://github.com/tobi/qmd) [E2](https://github.com/tobi/qmd) [E3](https://github.com/tobi/qmd) [E5](https://github.com/tobi/qmd) [E6](https://github.com/tobi/qmd) [E8](https://github.com/tobi/qmd).

```mermaid
flowchart LR
  Q["사용자 질의"] --> EXP["질의 확장 (LlamaChatSession)"]
  Q --> FTS["BM25 / FTS5 (documents_fts)"]
  Q --> VEC["벡터 검색 (sqlite-vec)"]
  EXP -->|"lex"| FTS
  EXP -->|"vec / hyde"| VEC
  FTS --> RRF["RRF 융합 + 위치 기반 블렌딩"]
  VEC --> RRF
  RRF --> RR["LLM 재정렬 (rankAndSort)"]
  RR --> OUT["최종 정렬 결과"]
```

원문은 타입이 지정된 확장 질의 가운데 `lex`는 BM25/FTS로, `vec`과 `hyde`는 벡터 검색으로 배타적으로 라우팅하며 원본 질의는 두 백엔드에 모두 전달한 뒤 RRF 융합과 재정렬을 거친다고 명시한다 [E2](https://github.com/tobi/qmd). 문서에 따르면 질의 변형 생성 단계에서는 `LlamaChatSession`을 활용한다 [E6](https://github.com/tobi/qmd). 원문은 `query` 명령이 위치 기반 블렌딩을 결합한 RRF(Reciprocal Rank Fusion)를 사용한다고 설명하며, 확장 질의가 맞지 않을 때 순수 RRF가 정확한 일치를 희석할 수 있기 때문에 최상위 보너스로 원본 질의 최상위 문서를 보존하고 위치 기반 블렌딩으로 재정렬기가 고신뢰 검색 결과를 훼손하는 일을 막는다고 밝힌다 [E3](https://github.com/tobi/qmd) [E4](https://github.com/tobi/qmd). 문서에 따르면 재정렬 단계는 `node-llama-cpp`의 `createRankingContext()`와 `rankAndSort()` API를 사용해 교차 인코더 재정렬을 수행하고, 관련성 점수로 정렬된 문서를 반환한다 [E5](https://github.com/tobi/qmd).

원문은 FTS 백엔드가 SQLite FTS5 BM25 원시 점수의 절댓값을, 벡터 백엔드가 코사인 거리의 역수 기반 변환값을, 재정렬기가 LLM 평점의 정규화 변환값을 사용한다고 정리한다 [E7](https://github.com/tobi/qmd). 문서에 따르면 마크다운 문서는 고정 토큰 경계 대신 점수화 알고리즘으로 섹션·문단·코드 블록 같은 자연스러운 경계를 찾아 청킹하며, 코드 펜스 내부 경계는 무시해 코드 블록이 가능하면 온전히 유지되도록 보호한다 [E9](https://github.com/tobi/qmd) [E10](https://github.com/tobi/qmd). 문서에 따르면 또한 `--chunk-strategy auto` 옵션을 켜면 `tree-sitter`로 코드 파일을 함수·클래스·임포트 경계 기준 AST 방식으로 분할하지만 마크다운과 기타 파일은 전략과 무관하게 항상 정규식 기반 청킹을 쓰며, 선택 의존성인 `tree-sitter` 문법이 설치되지 않으면 자동으로 정규식 전용 청킹으로 폴백한다 [E11](https://github.com/tobi/qmd) [E12](https://github.com/tobi/qmd) [E13](https://github.com/tobi/qmd).

## 대안 비교

이제 단일 검색 모드와 하이브리드·전송·원격 모델 대안을 비교해 보자.

문서에 따르면 QMD의 검색 모드와 평가 백엔드는 필요한 모델 구성에 따라 다음과 같이 구분된다 [E15](https://github.com/tobi/qmd) [E16](https://github.com/tobi/qmd) [E17](https://github.com/tobi/qmd).

| 모드 / 백엔드 | 검색 구성 | 추가 모델 요구 |
| :--- | :--- | :--- |
| `search` / `bm25` | FTS5 키워드 검색 전용 | LLM 불필요 |
| `vsearch` / `vector` | 벡터 의미 유사도 전용 | 임베딩 모델 |
| `hybrid` (`--no-rerank`) | BM25 + 벡터 RRF 융합, 재정렬 생략 | 임베딩 모델 |
| `full` / `query` | 질의 확장 + BM25 + 벡터 + LLM 재정렬 | 세 로컬 모델 전체 |

문서는 키워드 전용 `search`, 벡터 전용 `vsearch`, 하이브리드 `query` 모드를 함께 제시하며, CLI·SDK·MCP·HTTP 등 모든 검색 표면이 `operator`로 비교 방식을 지정하는 동일한 재귀 JSON AST 메타데이터 필터를 수용한다고 설명한다 [E15](https://github.com/tobi/qmd) [E34](https://github.com/tobi/qmd). 원문은 `--no-rerank` 옵션으로 LLM 재정렬을 건너뛰어 RRF 점수만 반환하면 CPU 환경에서 더 빠른 응답을 얻을 수 있다고 안내한다 [E17](https://github.com/tobi/qmd).

문서에 따르면 MCP 서버는 `query`, `get`, `multi_get`, `status`, `metadata` 도구를 노출하고 기본값으로 클라이언트별 하위 프로세스인 `stdio`를 쓰지만, 반복적인 모델 로딩을 피하는 상주 공유 서버가 필요할 때는 HTTP 전송을 선택할 수 있다 [E18](https://github.com/tobi/qmd) [E19](https://github.com/tobi/qmd). 원문은 HTTP 전송에서 LLM 모델이 요청 사이에도 VRAM에 로드된 상태를 유지하고, 임베딩·재정렬 컨텍스트는 일정 유휴 시간이 지나면 해제되었다가 다음 요청 시 약간의 재생성 지연을 거쳐 투명하게 다시 생성된다고 설명한다 [E20](https://github.com/tobi/qmd). 문서에 따르면 원격 임베딩을 쓸 때의 검색 경계 규칙이 별도로 정의되어 있으며, 로컬 재정렬기 대신 고정 엔드포인트 기반 TypeSafe System One 원격 재정렬(`typesafe:<model>`)을 선택하는 경로도 제공한다 [E29](https://github.com/tobi/qmd) [E37](https://github.com/tobi/qmd).

## 채택 조건

다음으로 실제 환경에 올리기 전에 챙겨야 할 런타임, 모델, 필터, 신뢰 경계를 살펴보자.

문서에 따르면 시스템 요구사항으로 일정 수준 이상의 `Node.js`와 `Bun` 런타임이 필요하며, macOS에서는 확장 지원을 위해 Homebrew `SQLite`를 요구한다 [E24](https://github.com/tobi/qmd). 원문은 QMD가 첫 사용 시 HuggingFace에서 내려받아 `~/.cache/qmd/models/`에 캐시하는 세 로컬 GGUF 모델(`embeddinggemma-300M-Q8_0`, `qwen3-reranker-0.6b-q8_0`, `qmd-query-expansion-1.7B-q4_k_m`)을 사용한다고 명시한다 [E25](https://github.com/tobi/qmd). 문서에 따르면 기본 임베딩 모델인 `embeddinggemma-300M`은 영어 중심으로 다국어(중국어·일본어·한국어) 커버리지가 제한되므로, `QMD_EMBED_MODEL` 환경 변수로 CJK 포함 다국어 계열인 `Qwen3-Embedding`으로 교체할 수 있다 [E26](https://github.com/tobi/qmd) [E27](https://github.com/tobi/qmd). 원문은 임베딩 모델 간 벡터가 서로 호환되지 않으므로 모델을 변경할 때 `qmd embed -f`로 재색인해야 한다고 안내한다 [E28](https://github.com/tobi/qmd).

문서에 따르면 메타데이터 필터는 RRF 융합과 재정렬 이전에 적용되어 반환되는 모든 결과가 조건을 만족하지만, 선택도가 높은 필터는 `limit`보다 적은 결과를 반환할 수 있고 어휘 검색은 제한된 오버페치 윈도우를 필터링하며 벡터 검색은 청크 벡터 수가 정해진 정확 스캔 상한을 넘으면 오버페치 후 후처리 필터링으로 전환된다 [E35](https://github.com/tobi/qmd) [E36](https://github.com/tobi/qmd). 원문은 원격 임베딩 사용 시 벡터 검색이 질의 임베딩 요청 전에 컬렉션·메타데이터 범위 내 원격 경계(원격 질의의 정확한 모델·핑거프린트 일치, 로컬 질의의 원격 벡터 행 거부)를 강제하고, 각 HTTP 호출을 리다이렉트·재시도·폴백·정규화 없이 타임아웃과 호출자 취소 신호가 결합된 단일 시도로 처리한다고 설명한다 [E29](https://github.com/tobi/qmd) [E30](https://github.com/tobi/qmd). 문서에 따르면 저장소에 체크인된 프로젝트 로컬 `.qmd/index.yml`의 `update` 명령, 프로젝트 외부 컬렉션 경로, 기본값 이외의 `models.*` 설정은 무인 실행(에이전트·CI·MCP)에서 자동 승인되지 않고 건너뛰며 프로젝트 내부 색인만 이어진다 [E32](https://github.com/tobi/qmd) [E33](https://github.com/tobi/qmd).

## 제약 조건

다음으로 운영 중 중단이나 보안 노출로 이어질 수 있는 한계를 살펴보자.

문서에 따르면 HTTP 서버는 라우팅 전 모든 요청을 검사해 루프백이 아닌 `Origin` 헤더나 바인딩 주소와 다른 `Host` 헤더를 거부해 브라우저의 DNS 리바인딩 접근을 막는다 [E22](https://github.com/tobi/qmd). 원문은 다만 모든 인터페이스에 바인딩하는 `--host` 설정 시 어떤 `Host` 값이 정당한지 알 수 없어 호스트 검사를 건너뛰고 시작 경고를 출력하며, 엔드포인트 자체가 비인증 상태이므로 외부 접근 가능 서버 앞단에 자체 인증을 두고 `QMD_ALLOWED_HOSTS`로 검사를 다시 활성화해야 한다고 명시한다 [E23](https://github.com/tobi/qmd). 문서에 따르면 MCP 종료 시 활성 요청을 짧은 유예 시간 동안 기다린 뒤 취소하며, 잔여 작업이 남으면 독립 서버는 비정상 종료 코드로 종료되고 네이티브 코드가 이벤트 루프를 차단하는 상황에 대비해 외부 슈퍼바이저가 여전히 필요하다 [E21](https://github.com/tobi/qmd).

원문은 컬렉션의 `update` 훅 명령이 비정상 종료하면 `qmd update`가 실패를 출력하고 전체 실행을 중단해 뒤따르는 컬렉션들이 재색인되지 않는다고 경고한다 [E31](https://github.com/tobi/qmd). 문서에 따르면 TypeSafe System One 원격 재정렬은 설정 가능한 엔드포인트·모델 탐색·로컬 폴백·재시도가 없으며, 문서화된 요청 상한은 비용 상한이 아니어서 문서 단위로 과금될 수 있고 취소하더라도 이미 전송된 요청은 철회할 수 없다 [E37](https://github.com/tobi/qmd) [E38](https://github.com/tobi/qmd). 문서에 따르면 또한 `qmd bench`의 예제 픽스처와 테스트 코퍼스는 git 체크아웃에만 포함되어 배포된 npm 패키지에는 없으며, 대상 컬렉션이 색인되어 있지 않아도 경고 없이 모두 영점으로 실행이 끝난다 [E39](https://github.com/tobi/qmd) [E40](https://github.com/tobi/qmd).

## 판단 기준

여기서 어떤 조건에서 전체 파이프라인을 택하거나 다른 경로로 되돌아갈지 따져 보자.

추론: 단순 키워드 검색이나 단일 모드(`search`·`vsearch`)만으로 충분하거나, 로컬 GGUF 모델 저장·추론 자원과 런타임 요구사항을 감당하기 어렵거나, 외부 접근 가능한 HTTP 엔드포인트 앞단에 자체 인증을 둘 수 없고 `update` 훅 실패에 따른 전체 갱신 중단이나 원격 재정렬 과금 위험을 감수하기 어려운 조건이라면 QMD 전체 파이프라인 대신 경량 어휘 검색이나 재정렬을 끈 모드를 선택하는 편이 합리적이며, 반대로 CLI·SDK·MCP·HTTP 전반에서 메타데이터 비교 필터 AST와 다국어 임베딩 교체·재색인 및 로컬 재정렬을 통합 운영해야 하는 경우라면 도입을 검토할 수 있다 [E15](https://github.com/tobi/qmd) [E23](https://github.com/tobi/qmd) [E24](https://github.com/tobi/qmd) [E25](https://github.com/tobi/qmd) [E26](https://github.com/tobi/qmd) [E28](https://github.com/tobi/qmd) [E31](https://github.com/tobi/qmd) [E34](https://github.com/tobi/qmd) [E38](https://github.com/tobi/qmd).

추론: 한국어 비중이 높은 마크다운 지식 베이스를 QMD로 색인할 경우 `embeddinggemma-300M`의 다국어 한계를 고려해 최초 색인 전에 `QMD_EMBED_MODEL`로 `Qwen3-Embedding`을 지정하는 방안을 먼저 검토하면 추후 `qmd embed -f` 전체 재색인 비용을 줄이는 데 유리할 수 있다 [E26](https://github.com/tobi/qmd) [E27](https://github.com/tobi/qmd) [E28](https://github.com/tobi/qmd). 추론: 여러 MCP 클라이언트나 에이전트가 동시에 검색을 요청하는 환경이라면 하위 프로세스별 반복 로딩이 생기는 기본 `stdio` 대신 로컬 루프백 바인딩 기반 `http` 전송을 검토할 수 있으며, 반대로 단일 클라이언트만 간헐적으로 붙거나 상주 프로세스 관리·외부 슈퍼바이저 부담을 피하고 싶은 경우라면 `stdio` 구성을 유지하는 편이 단순할 수 있다 [E19](https://github.com/tobi/qmd) [E20](https://github.com/tobi/qmd) [E21](https://github.com/tobi/qmd) [E22](https://github.com/tobi/qmd).

## 결론

추론: 로컬 문서 검색 엔진의 가치는 모든 질의에 무거운 전체 파이프라인을 강제하는 데 있지 않고, 키워드 전용·벡터 전용·재정렬 생략 하이브리드·교차 인코더 재정렬 모드를 한 저장소 안에서 선택 가능하게 두고 런타임·모델·신뢰·인증 경계가 맞는 조건에서만 단계적으로 확장하는 데 있다고 판단할 수 있다 [E1](https://github.com/tobi/qmd) [E16](https://github.com/tobi/qmd) [E24](https://github.com/tobi/qmd) [E25](https://github.com/tobi/qmd).
