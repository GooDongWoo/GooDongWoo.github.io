---
title: "A2A/MCP: 선택 기준"
summary: "멀티 에이전트 시스템에서 MCP로 도구를 연결하는 것과 별도로 Agent-to-Agent 프로토콜을 도입해야 하는 경계는 어디인가?"
date: '2027-01-01'
tags:
- a2a
- mcp
- multi-agent
- protocol
- agent-architecture
draft: true
---

## A2A/MCP: 대안 비교

먼저 멀티 에이전트 시스템에서 도구 연동과 에이전트 협업의 경계를 살펴보자.

문서에 따르면 인공지능 에이전트 생태계의 상호운용성에는 도구 연결과 에이전트 협업이라는 서로 다른 과제가 공존하며, A2A(Agent2Agent) 프로토콜과 MCP(Model Context Protocol)가 각자 별도이지만 상호보완적인 층위를 담당한다 [E11](https://github.com/a2aproject/A2A/blob/main/docs/topics/a2a-and-mcp.md). 원문은 MCP를 단일 애플리케이션 안에서 에이전트의 내부 역량을 확장하는 수직적 연결로 규정하며, 도구나 리소스, 스킬을 붙일수록 해당 에이전트 혼자 처리할 수 있는 범위가 넓어진다고 설명한다 [E12](https://github.com/a2aproject/A2A/blob/main/docs/topics/a2a-and-mcp.md). 문서는 반대로 A2A를 다른 팀이나 부서, 파트너 조직의 에이전트까지 경계를 넘어 발견하고 협상하며 정보를 주고받는 수평적 연결로 정의한다 [E13](https://github.com/a2aproject/A2A/blob/main/docs/topics/a2a-and-mcp.md). 원문은 이를 요약해 MCP가 각 에이전트에 깊이를 더한다면 A2A는 시스템 전체에 도달 범위를 넓혀 준다고 정리한다 [E14](https://github.com/a2aproject/A2A/blob/main/docs/topics/a2a-and-mcp.md).

문서에 따르면 MCP는 대규모 언어 모델(LLM)의 함수 호출과 유사한 구조화된 방식으로 도구 기능을 기술하고 입력 전달과 구조화된 출력 수신을 표준화해, 에이전트가 외부 API나 데이터베이스 질의, 사전 정의된 함수에 접근하도록 연결하는 메커니즘을 제공한다 [E15](https://github.com/a2aproject/A2A/blob/main/docs/topics/a2a-and-mcp.md). 원문은 A2A가 독립적이고 내부가 가려진 에이전트들이 동등한 주체로 소통하도록 애플리케이션 계층 프로토콜을 제공하며, 상호 발견과 상호작용 협상, 공유 작업 관리, 대화 문맥 및 복합 데이터 교환을 다룬다고 소개한다 [E16](https://github.com/a2aproject/A2A/blob/main/docs/topics/a2a-and-mcp.md). 문서는 이러한 역할 차이의 기준이 상호작용 대상의 성격에 있다고 보며, MCP 영역의 도구는 명확한 입출력을 가진 무상태 기능 위주인 반면 A2A 영역의 에이전트는 추론과 계획, 다중 도구 활용, 긴 상태 유지와 멀티턴 대화를 수행하는 자율 시스템으로 대조한다 [E17](https://github.com/a2aproject/A2A/blob/main/docs/topics/a2a-and-mcp.md).

원저자는 A2A 없이 여러 에이전트를 연동할 때 개발자가 MCP처럼 에이전트를 단순 도구로 감싸 노출하는 경우가 많지만, 이는 직접 협상하도록 설계된 에이전트의 역량을 제한하고 지점 간 맞춤 연동 부담과 확장성 저하, 일관성 부족한 보안 공백을 초래한다고 지적한다 [E32](https://github.com/a2aproject/A2A/blob/main/docs/topics/what-is-a2a.md). 문서에 따르면 에이전트를 단순 도구로 포장하는 방식은 에이전트의 전체 역량을 담아내기 어렵다 [E37](https://github.com/a2aproject/A2A/blob/main/docs/topics/what-is-a2a.md).

## 작동 원리

이제 에이전트 스택 안에서 A2A가 어떤 계층과 통신 흐름으로 놓이는지 정리해 보자.

문서는 전체 에이전트 스택에서 LLM 모델이 추론의 기반을 맡고, LangGraph나 CrewAI, ADK 같은 프레임워크가 에이전트 구현 도구를 제공하며, MCP가 모델과 데이터 및 외부 자원을 잇고, A2A가 조직과 프레임워크를 가로지르는 에이전트 간 통신을 표준화한다고 배치한다 [E35](https://github.com/a2aproject/A2A/blob/main/docs/topics/what-is-a2a.md). 원문은 A2A가 특정 프레임워크에 의존하거나 우대하지 않으므로 서로 다른 개발 키트와 프레임워크로 만든 에이전트들도 함께 협업할 수 있다고 명시한다 [E38](https://github.com/a2aproject/A2A/blob/main/docs/topics/what-is-a2a.md). 문서에 따르면 A2A 설계 원칙은 단순성, 엔터프라이즈 준비성, 비동기성, 모달리티 독립성, 불투명한 실행에 기반하며, 내부 로직이나 메모리, 독자 도구를 노출하지 않은 채 선언된 역량과 공유 문맥만으로 협업해 지식재산과 보안을 보호한다 [E34](https://github.com/a2aproject/A2A/blob/main/docs/topics/what-is-a2a.md).

원문은 핵심 이점으로 HTTPS 기반 보안 협업, 벤더와 프레임워크 간 상호운용성, 에이전트 자율성 유지, 맞춤 플러그인 제거, SSE(Server-Sent Events) 스트리밍과 비동기 처리를 통한 LRO(long-running operations) 지원을 꼽는다 [E33](https://github.com/a2aproject/A2A/blob/main/docs/topics/what-is-a2a.md). 문서에 따르면 A2A 요청 수명 주기는 에이전트 발견, 인증, 그리고 단일 요청·응답을 처리하는 SendMessage와 작업 갱신 스트림을 제공하는 SendStreamingMessage 메시징 API라는 단계로 이어진다 [E39](https://github.com/a2aproject/A2A/blob/main/docs/topics/what-is-a2a.md) [E40](https://github.com/a2aproject/A2A/blob/main/docs/topics/what-is-a2a.md).

원문은 A2A v1.0 버전이 무상태 계층형 구조와 표준 프로토콜 바인딩 같은 웹 아키텍처 원칙에 맞물려 있어, 조직이 기존 웹 시스템의 로드 밸런싱, 게이트웨이, 보안, 관측성 패턴을 그대로 활용해 에이전트 상호작용을 확장할 수 있다고 강조한다 [E6](https://github.com/a2aproject/A2A/blob/main/docs/blog/posts/announcing-1.0.md). 문서는 A2A가 다중 프로토콜 바인딩과 버전 협상, 공통 시맨틱 모델을 결합해 서로 다른 기술 스택과 조직 경계를 넘어도 예측 가능한 상호운용을 지향한다고 설명한다 [E3](https://github.com/a2aproject/A2A/blob/main/docs/blog/posts/announcing-1.0.md). 문서에 따르면 표준은 JSON+HTTP, gRPC, JSON-RPC 같은 검증된 프로토콜 위에 구축되며 단순한 형태에서는 단일 HTTP 요청으로도 상호작용을 시작할 수 있다 [E7](https://github.com/a2aproject/A2A/blob/main/docs/blog/posts/announcing-1.0.md). 문서는 클라이언트가 워크로드와 운영 요구에 따라 폴링, 스트리밍, 웹훅 가운데 알맞은 방식으로 작업 갱신과 응답을 소비할 수 있다고 안내한다 [E8](https://github.com/a2aproject/A2A/blob/main/docs/blog/posts/announcing-1.0.md).

## 구현 원리

다음으로 장기 실행과 멀티턴 수정 요청이 Message와 Task 수명 주기에서 어떻게 나뉘는지 살펴보자.

문서에 따르면 A2A 에이전트는 즉시 끝나는 자체 완결형 상호작용에는 무상태 Message로 응답하고, 진행 보고나 추가 입력 요청이 필요한 작업에는 정의된 수명 주기를 갖는 상태 기반 Task를 시작한다 [E23](https://github.com/a2aproject/A2A/blob/main/docs/topics/life-of-a-task.md). 원문은 Task가 input-required나 auth-required 같은 중단 상태 또는 completed, canceled, rejected, failed 같은 종료 상태에 이를 때까지 실행된다고 설명한다 [E23](https://github.com/a2aproject/A2A/blob/main/docs/topics/life-of-a-task.md). 문서는 contextId 식별자가 관련 Task 객체와 독립 Message 객체를 하나로 묶어 일련의 상호작용에 연속성을 부여한다고 정의한다 [E24](https://github.com/a2aproject/A2A/blob/main/docs/topics/life-of-a-task.md).

문서에 따르면 단순 트랜잭션이나 작업 범위 사전 합의에는 Message를 쓰고, 장기간 추적이 필요한 작업에는 Task를 생성한다 [E25](https://github.com/a2aproject/A2A/blob/main/docs/topics/life-of-a-task.md). 문서는 구현 복잡도에 따라 에이전트를 Message만 반환하는 유형, 단순 응답도 완료된 Task로 감싸는 Task 생성 유형, 범위 협상에는 Message를 쓰고 실행이 확정되면 Task로 전환하는 하이브리드 유형으로 분류하며, 일단 Task가 생성되면 이후 응답은 Task로만 오가고 완료 뒤에는 추가 메시지를 보낼 수 없다고 명시한다 [E26](https://github.com/a2aproject/A2A/blob/main/docs/topics/life-of-a-task.md).

원문은 이전 작업 결과를 바탕으로 후속 요청이나 수정을 보낼 때 동일한 contextId 아래에서 Message의 referenceTaskIds 필드로 원본 작업을 가리킨다고 설명한다 [E27](https://github.com/a2aproject/A2A/blob/main/docs/topics/life-of-a-task.md). 문서에 따르면 종료 상태에 도달한 Task는 재시작할 수 없으며, 수정이나 후속 작업은 반드시 같은 contextId 안에서 새로운 Task로 시작해야 한다 [E28](https://github.com/a2aproject/A2A/blob/main/docs/topics/life-of-a-task.md). 원문은 같은 contextId 내에서 후속 메시지마다 별개의 병렬 Task를 생성해 개별 작업을 추적하고 선행 작업이 끝나는 즉시 의존 작업을 이어갈 수 있다고 소개한다 [E29](https://github.com/a2aproject/A2A/blob/main/docs/topics/life-of-a-task.md).

문서에 따르면 아티팩트 변경 이력과 버전 연결 관리 책임은 클라이언트에 있으며, 이러한 연결 관계 자체는 A2A 프로토콜 명세의 일부가 아니다 [E30](https://github.com/a2aproject/A2A/blob/main/docs/topics/life-of-a-task.md). 원문은 클라이언트 측 추적을 돕기 위해 서버 에이전트가 기존 아티팩트의 수정본을 만들 때 일관된 artifact-name을 재사용하도록 권고한다 [E31](https://github.com/a2aproject/A2A/blob/main/docs/topics/life-of-a-task.md).

## 비교

여기서 원격 에이전트를 MCP 리소스로 노출하는 절충안과 병행 구성을 비교해 보자.

문서는 A2A 서버가 잘 정의되어 도구처럼 무상태로 호출 가능한 일부 스킬을 MCP 호환 리소스로 노출할 수 있으며, 이 경우 다른 에이전트가 Agent Card에서 파생된 MCP 스타일 도구 설명으로 해당 스킬을 발견할 수 있다고 제시한다 [E20](https://github.com/a2aproject/A2A/blob/main/docs/topics/a2a-and-mcp.md). 원문은 그럼에도 A2A의 핵심 강점이 일반 도구 호출을 넘어서는 유연하고 상태 기반인 협업에 있으며, A2A는 작업을 함께 파트너십으로 수행하는 관점이고 MCP는 기능을 호출해 사용하는 관점에 가깝다고 대비한다 [E21](https://github.com/a2aproject/A2A/blob/main/docs/topics/a2a-and-mcp.md).

문서에 따르면 실무에서는 많은 시스템이 에이전트 내부의 도구·문맥 통합에 MCP를, 에이전트 간 통신과 조율에 A2A를 함께 배치하는 이중 구성을 택한다 [E9](https://github.com/a2aproject/A2A/blob/main/docs/blog/posts/announcing-1.0.md) [E18](https://github.com/a2aproject/A2A/blob/main/docs/topics/a2a-and-mcp.md). 원문은 자동차 정비소 예시를 통해 고객과 정비소 간 대화, 정비소와 외부 부품 공급 에이전트 간 발주 조율은 A2A가 맡고, 정비 에이전트가 진단 스캐너나 정비 매뉴얼 데이터베이스, 리프트 같은 구조화된 도구를 다루는 작업은 MCP가 맡는 경계를 드러낸다 [E19](https://github.com/a2aproject/A2A/blob/main/docs/topics/a2a-and-mcp.md). 문서는 두 프로토콜을 함께 활용해야 에이전트 간 협업과 도구 통합을 모두 아우르는 유연하고 상호운용적인 시스템을 구축할 수 있다고 정리한다 [E22](https://github.com/a2aproject/A2A/blob/main/docs/topics/a2a-and-mcp.md).

## 제약 조건

이제 실제 아키텍처에 표준을 들일 때 필요한 요구사항과 한계를 따져 보자.

문서에 따르면 A2A Protocol v1.0 표준은 주요 기술 기업 대표로 구성된 기술 운영 위원회의 지도 아래 나온 첫 안정 프로덕션 표준이다 [E2](https://github.com/a2aproject/A2A/blob/main/docs/blog/posts/announcing-1.0.md). 원문은 v1.0 릴리스가 개념의 재발명보다 성숙도에 초점을 두어 모호한 영역을 명확히 하고 엔터프라이즈 배포 요구를 반영했으며, 공식 SDK를 통해 기존 버전과의 매끄러운 연동을 지향한다고 설명한다 [E4](https://github.com/a2aproject/A2A/blob/main/docs/blog/posts/announcing-1.0.md). 문서에 따르면 v1.0 버전의 주요 엔터프라이즈 기능에는 다중 프로토콜 바인딩과 버전 협상을 통한 이기종 환경 지원, 단일 엔드포인트에서 다수 에이전트를 호스팅하는 멀티테넌시, 조직 경계 너머 신뢰 검증을 위한 서명된 Agent Card, 레거시 패턴을 제거한 개선된 보안 체계가 포함된다 [E5](https://github.com/a2aproject/A2A/blob/main/docs/blog/posts/announcing-1.0.md).

원문은 v1.0 명세 강화 과정에서 상호작용 프로토콜에 호환성을 깨는 변경이 포함되었으나, AgentCard는 하위 호환 방식으로 발전해 기존 v0.3 버전과 v1.0 지원을 동시에 광고할 수 있어 전면 전환 대신 점진적 마이그레이션이 가능하다고 밝힌다 [E10](https://github.com/a2aproject/A2A/blob/main/docs/blog/posts/announcing-1.0.md). 문서에 따르면 종료 상태의 Task는 다시 열 수 없어 후속 수정마다 새 Task를 생성해야 하며 [E28](https://github.com/a2aproject/A2A/blob/main/docs/topics/life-of-a-task.md), 아티팩트 버전 연결 이력 역시 A2A 명세 바깥에서 클라이언트가 직접 유지해야 하는 제약이 있다 [E30](https://github.com/a2aproject/A2A/blob/main/docs/topics/life-of-a-task.md). 원문은 에이전트를 MCP 스타일 도구로 감싸는 대안이 직접 협상과 멀티턴 상호작용을 제한하는 한계를 안고 있다고 거듭 명시한다 [E32](https://github.com/a2aproject/A2A/blob/main/docs/topics/what-is-a2a.md) [E36](https://github.com/a2aproject/A2A/blob/main/docs/topics/what-is-a2a.md).

## 언제 A2A 도입을 고려할까?

제시된 비교와 제약을 종합해 추론하면, 외부 팀·조직 경계를 넘는 에이전트와 협업하거나 멀티턴 협상, 불투명한 실행, 서명된 Agent Card 검증 및 멀티테넌시 요구가 동반되는 경우라면 에이전트를 도구로 포장하지 말고 MCP 내부 연동과 함께 A2A를 도입하는 구성을 검토할 만하다 [E5](https://github.com/a2aproject/A2A/blob/main/docs/blog/posts/announcing-1.0.md) [E17](https://github.com/a2aproject/A2A/blob/main/docs/topics/a2a-and-mcp.md) [E32](https://github.com/a2aproject/A2A/blob/main/docs/topics/what-is-a2a.md). 반대로 연동 대상이 명확한 입출력을 가진 무상태 기능으로 환원되고 별도의 대화 협상이나 장기 상태 추적이 필요 없는 조건이라면, A2A 작업 수명 주기 전체를 운영하기보다 MCP 도구 연동으로 단순화하거나 원격 에이전트의 해당 스킬만 MCP 호환 리소스로 노출하는 편이 적합한 선택지가 된다 [E17](https://github.com/a2aproject/A2A/blob/main/docs/topics/a2a-and-mcp.md) [E20](https://github.com/a2aproject/A2A/blob/main/docs/topics/a2a-and-mcp.md) [E28](https://github.com/a2aproject/A2A/blob/main/docs/topics/life-of-a-task.md).

이미 v0.3 기반 에이전트를 운영 중인 환경이라면, 상호작용 프로토콜의 호환성 변경 위험을 고려해 일괄 전환 대신 AgentCard의 동시 버전 광고 기능을 활용한 점진적 마이그레이션 전략을 먼저 수립하는 판단이 타당하다 [E10](https://github.com/a2aproject/A2A/blob/main/docs/blog/posts/announcing-1.0.md). 정리하자면 아티팩트 버전 계보 관리가 서버가 아닌 클라이언트 책임이라는 점과 종료된 Task의 재시작 불가 특성을 감안할 때, 단일 애플리케이션 안에서 정해진 도구 호출만으로 요구가 충족되는 조건에서는 A2A 도입을 보류하고 MCP에 집중하는 쪽으로 결정을 뒤집을 수 있다 [E20](https://github.com/a2aproject/A2A/blob/main/docs/topics/a2a-and-mcp.md) [E28](https://github.com/a2aproject/A2A/blob/main/docs/topics/life-of-a-task.md) [E30](https://github.com/a2aproject/A2A/blob/main/docs/topics/life-of-a-task.md).
