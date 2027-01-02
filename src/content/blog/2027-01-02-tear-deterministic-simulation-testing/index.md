---
title: 'Tear: 선택 기준'
summary: 결정론적 시뮬레이션 테스트에서 비결정성 제어를 OS 계층에 둘 때와 런타임 내부에 둘 때의 선택 기준은 무엇일까?
date: '2027-01-02'
tags:
- deterministic-testing
- simulation-testing
- tear
- os-sandbox
- reliability
draft: true
---

## 작동 원리

여기서 먼저 `tear`의 계층 구조와 설계 철학을 살펴보자.

문서는 `tear`를 실제 앱을 구동하는 결정론적 테스트와 다중 언어 속성 기반 테스트를 결합해 동시성, 상태, 프로토콜 버그를 찾는 툴킷이라고 소개한다 [E32](https://github.com/anomalyco/tear/blob/dev/README.md).

원문은 API나 런타임 동작을 결정론적으로 만들 때 프로세스 주변·하위 계층인 네이티브(`Ring-0`~`Ring-2`)에 둘지, 호스트 내부(`Ring-3`)에 패치할지를 가르는 기준을 다룬다 [E2](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md).

원문은 네이티브 계층(`Ring-0`~`Ring-2`)이 앱 코드 실행 전 런타임 바깥과 아래에서 동작하며 공유 상태(`TEAR_SHM`: 가상 시각 `T`, 시드 `S`, 식별자, 네트워크 격리)로 일관된 주변 물리 환경을 제공하고, 인호스트 계층(`Ring-3`)은 런타임 안에서 능동 제어, 인과적 의미론, 입증된 엔진 벽(경쟁 상태 재정렬 `--schedule`, 구조화된 장애 주입, 턴 경계 파악, OS가 보지 못하는 내부 우회)을 담당한다고 설명한다 [E1](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md).

문서에 따르면 프로세스 바깥의 OS에서 안쪽 앱 코드로 갈수록 계층이 높아지며, 아래 계층으로 내릴수록 API별 몽키패칭 없이 더 많은 API를 자동으로 포괄한다 [E3](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md).

문서는 구체적인 계층 구성을 다음과 같이 정리한다: `Ring-0`은 프로세스 시작 전 Linux `unshare`·`/tear/{data,src}` 마운트·ASLR 해제(`ADDR_NO_RANDOMIZE`)·`PR_SET_TSC`, macOS Seatbelt(`sandbox_init`), Windows Job Object·AppContainer·Firewall 및 `TZ=UTC`·`LC_ALL=C`·`OPENSSL_ia32cap` 환경 변수로 샌드박스를 구성하고, `Ring-1`은 `main()` 전에 주입되는 C 공유 라이브러리(`libtear_det.so`, `libtear_det.dylib`, `tear_det.dll`)로 `LD_PRELOAD`·`[vdso]` 패치·`SECCOMP_RET_TRAP`·`LD_AUDIT`·`DYLD_INSERT_LIBRARIES`·Detours 후킹을 통해 OS/libc/`Win32` 호출(시계, 엔트로피, `stat`/`readdir`/`mkdtemp`, C SQLite, 이식 가능한 `libm`, 스레드풀 직렬화, 네이티브 소켓·타이머)을 가로채며 `TEAR_SHM` 공유 페이지를 읽는다 [E4](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md).

문서는 `Ring-2`가 수정하지 않은 기본 런타임에 전달하는 플래그와 컴포지터 제어(Node `--predictable`·`--predictable-gc-schedule`·`--random-seed`·`--hash-seed`·`UV_THREADPOOL_SIZE`, Bun `BUN_JSC_forceWeakRandomSeed`·단일 스레드 JIT/GC, Swift `SWIFT_DETERMINISTIC_HASHING`, Browser `chrome-headless-shell`·CDP `VirtualTimePolicy`·`BeginFrame`·SwiftShader·`ffmpeg` 단일 스레드 비트 동일 인코딩)를 묶고, `Ring-3`은 `hosts/typescript`·`hosts/browser`·`hosts/cloudflare` 또는 Rust/Swift 호스트 SDK 내부의 능동 제어와 입증된 `Gate-3` 엔진 벽 대응에만 한정한다고 명시한다 [E4](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md).

원문은 핵심 원칙으로 주변 물리 환경이 프로세스 아래에 놓여야 `Date.now()`, `Intl`, `Temporal`, `performance.now()`, `fs.stat.mtime`, SQLite `datetime('now')`, 네이티브 Rust/Swift 시계가 함께 움직이며 JS API를 하나씩 패치하면 형제 API와 네이티브 라이브러리로 비결정성이 샌다고 강조한다 [E6](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md).

문서는 반대로 경쟁 상태 탐색(`--schedule`), 프로토콜 장애의 보류·절단·주입, 단일 프로세스 안 다중 논리 노드 분리, `.unref()` 존중, 턴 정지(quiescence) 감지, 소스맵 기반 JS 호출 스택 출력은 OS 심(shim)만으로 부족해 `Ring-3`에 둔다고 설명한다 [E6](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md).

원문은 설계 원칙 문서에서도 모든 비결정성 원천을 명시적 입력으로 제어하며 모킹은 외부 경계(LLM 제공자, OAuth, 결제, 업스트림 서비스)로 축소해 실제 앱 코드·스토리지·파서를 구동한다고 밝힌다 [E28](https://github.com/anomalyco/tear/blob/dev/PRINCIPLES.md) [E31](https://github.com/anomalyco/tear/blob/dev/PRINCIPLES.md).

## 선택 기준

이제 비결정적 API를 어떤 순서로 배치할지 살펴보자.

문서는 어떤 비결정적 API나 버그, PR이든 다섯 단계 관문(`Gate-1`~`Gate-5`)을 순서대로 통과시키고 처음 해당하는 관문에서 결정을 멈춘다고 안내한다 [E7](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md).

문서에 따르면 `Gate-1`(제어와 탐색)에서는 경쟁 순서 재정렬(`--schedule`), 프로토콜 장애의 보류·절단·주입, 단일 PID 내 다중 노드 분리, `.unref()`와 턴 정지 준수, JS 호출 지점 스택 수집이 필요하면 `Ring-3`에 배치하고 우회 가능성이 있을 때 `Ring-0`/`Ring-1` 안전망을 짝짓는다 [E8](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md).

문서에 따르면 `Gate-2`(네이티브 물리 환경)는 가상 시각 `T`·시드 `S`·표준 식별자와의 재현 가능성 또는 동기화만 필요하고 호출마다 OS 시스콜이나 C 라이브러리 경계를 넘거나 엄격히 단일 노드 시행별 콜드 실행(cold-per-trial)이면서 감시 모드(watch mode) 요구사항이 없는 호스트인 경우 `Ring-0`에서 `Ring-1`, `Ring-2` 순으로 가능한 한 아래 계층에 밀어 넣고 JS 몽키패칭을 금지한다 [E9](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md).

원문은 `Gate-3`(입증된 엔진/C++ 벽)를 엄격히 보호된 예외로 두어, 시스콜 부재·트랩 불가 하드웨어/C++ 내부·노드 간 캐시된 사용자 공간 상태·비동기 커널 병합 가운데 하나에 해당함을 실증할 때만 최소 `Ring-3` 심(shim)을 허용한다고 규정한다 [E10](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md) [E13](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md).

문서는 `Gate-4`(가상화 또는 명시적 거부)에서 `SharedArrayBuffer`와 블로킹 `Atomics.wait` 같은 비스케줄 OS 스레드 동시성이나 WebRTC·WebGPU·실시간 `AudioContext`·인스펙터·원시 FFI처럼 가상화하기 어려운 하드웨어를 다룰 때, 앱 의미를 깨지 않고 가상화할 수 있으면 `DetWorker`·`Atomics.waitAsync` 같은 `Ring-3` 가상화를 쓰고 그렇지 않으면 조용히 흘리지 말고 호출 지점을 포함한 구조화된 탈출 실패로 명시 거부한다고 설명한다 [E11](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md).

원문은 `Gate-5`(크로스 플랫폼 정직성)에서 OS 간 폰트·픽셀·ULP 일치를 요구하지 않는 대신 모든 PR이 Linux, macOS, Windows, Browser 네 대상에서 각 API를 어떻게 처리하는지 명시해야 한다고 규정한다 [E12](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md).

## 비교

다음으로 항목별 네이티브와 인호스트 대안을 비교해 보자.

문서는 비교 행렬을 통해 네이티브(`Ring-0`~`Ring-2`)와 인호스트(`Ring-3`)가 맡을 영역을 구분한다 [E22](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md).

문서에 따르면 시계 조회(`Date`, `Intl`, `Temporal`, `performance.now`, `stat.mtime`, SQLite `now`)는 단일 원천인 `TEAR_SHM->realtime_ns`를 통해 네이티브에 두며, C 수준 감시 카운터는 V8/JSC 동기 GC 추적기가 메인 스레드에서 읽는 `CLOCK_MONOTONIC`이 아니라 메인 스레드 `CLOCK_REALTIME`만 검사해야 하고, `Ring-3`은 입증된 `Gate-3` 버그(Blink `TimeClamper`)나 감시 모드 JS 스택 추적에만 쓴다 [E22](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md).

문서는 엔트로피·PRNG·암호화·해시 시드 역시 OS 후킹과 `OPENSSL_ia32cap`, 엔진 플래그로 JS·`node:vm`·SQLite·Rust·Swift를 함께 덮는 네이티브를 기본으로 삼되, 브라우저 BoringSSL처럼 하드웨어 `rdrand`가 OS를 우회하거나 노드 간 사용자 공간 PRNG 캐시가 남을 때만 `Ring-3`에 둔다고 비교한다 [E22](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md).

원문은 능동 경쟁 탐색(`--schedule`)의 경우 `Ring-1`이 임의 스케줄 선택이 아니라 단일한 재현 가능 순서만 제공하므로 `EffectHostScheduler`·`AsyncBoundaryScheduler`·DO 게이트·스위치를 갖춘 `Ring-3`이 맡아야 한다고 구분한다 [E22](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md).

문서에 따르면 타이머·`.unref()`·다중 노드 `evict`는 Rust/Swift 네이티브 호스트(`TEAR_SHM->next_timer_ns`)와 브라우저(CDP `VirtualTime`)가 네이티브 계층에서 처리하지만, Node·Bun·CF에서는 OS 이벤트 루프가 JS `.unref()`나 노드별 `evict`를 보지 못해 `Ring-3`이 담당한다 [E22](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md).

원문은 네트워크 장애 주입과 SSE 청크 제어에서 누출 차단용 `Ring-0` 이그레스 격리와 Rust/Swift/C용 `Ring-1` 소켓 스위치를 네이티브에 두고, TLS 부담 없이 정확한 SSE 청크와 다중 노드 DO를 다루는 JS/브라우저 인밴드 스위치를 `Ring-3`에 배치한다 [E22](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md).

문서는 파일시스템 메타데이터·디렉터리 정렬·`ENOSPC`/`EIO` 오류 주입을 네이티브에 두면 JS `fs`와 C SQLite WAL 복구가 동일하게 다뤄지며 `Ring-3`은 커널 `inotify`가 이벤트를 병합하는 `fs.watch`와 `AsyncBoundaryScheduler` 정렬만 맡는다고 정리한다 [E22](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md).

원문은 시스콜이 없는 엔진 내부 상태(`heapUsed`, `WeakRef`, `process.exit`)는 OS가 전혀 보지 못해 `Ring-3` 최소 가드가 필요하며, 가상화 불가능한 탈출(`RTCPeerConnection`, `Atomics.wait`, `_kill`)은 `Ring-0` 격리로 네트워크·프로세스 탈출을 잡으면서 `Ring-3`에서 JS 스택 트레이스와 함께 명시적으로 거부한다고 설명한다 [E22](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md).

## 제약 조건

여기서 `Gate-3` 예외가 열리는 네 가지 엔진·커널 벽을 살펴보자.

문서는 PR이 시스콜 추적, 디스어셈블리, 또는 `Ring-0`~`Ring-2` 아래 최소 재현 같은 실증 근거를 제시할 때만 `Gate-3` 예외를 연다고 밝힌다 [E14](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md).

원문은 첫째 벽인 시스콜 없는 엔진 내부가 RAM 안에서만 값을 계산해 `Ring-1`이 가로챌 OS 호출이 없으며, V8/JSC 내부 힙 구조체인 `process.memoryUsage().heapUsed`/`heapTotal`과 내부 GC 휴리스틱인 `WeakRef`/`FinalizationRegistry`가 여기에 속한다고 설명한다 [E15](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md).

문서에 따르면 둘째 벽은 런타임이 원시 CPU 명령어로 OS API를 우회하거나 내부 C++ 지터·제약을 추가하는 경우다 [E16](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md).

원문은 구체적 사례로 Chromium의 `chrome-headless-shell` BoringSSL이 원시 `rdrand` 명령어를 실행하고 내부 Mojo 스레드와 경합해 `getrandom`·`[vdso]`·`/dev/urandom`을 우회한다는 점과, macOS Chromium이 `HeadlessExperimental.beginFrame`을 미지원으로 거부한다는 점을 든다 [E17](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md) [E18](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md).

문서는 셋째 벽으로 시작 시점에 OS 경계를 단 한 차례만 넘어 인메모리 캐시나 PRNG를 시딩한 뒤 이후 호출을 RAM에서 처리하는 구조를 꼽으며, OpenSSL/BoringSSL 사용자 공간 CTR-DRBG, 웜 다중 시행의 V8/JSC `--random-seed`, 다중 DO `TEAR_SHM` 시드 교체에 걸리는 SQLite 내부 `sqlite3Prng`(호출마다 `TEAR_SHM`을 읽는 소형 C 확장 `sqlite3_tearsqlite_init`으로 해결)를 사례로 제시한다 [E19](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md).

원문은 넷째 벽인 비동기 커널 병합이 OS가 이벤트를 보긴 하지만 실시간 스케줄링 경계에서 사용자 공간에 전달하기 전에 이벤트를 합치거나 나누는 현상이라며, 연속된 빠른 쓰기가 실행마다 병합되거나 분리돼 도착할 수 있는 `fs.watch`(`inotify`, `FSEvents`, `ReadDirectoryChangesW`)를 예로 든다 [E20](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md).

문서는 PR 리뷰 시 네 가지 벽을 입증하지 못한 채 `Intl`, `Temporal`, `File.lastModified`, `os.uptime` 같은 물리 API를 JS에서 패치하면 `Gate-2`로 되돌리고, 벽을 입증하면 업스트림 수정 시 제거할 수 있도록 해당 벽을 명시한 인라인 주석과 함께 최소 `Ring-3` 심(shim)만 수용한다고 강조한다 [E21](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md).

## 한계

이제 문서가 명시한 운영상 한계와 확인 범위를 정리해 보자.

원문은 Linux의 정적 링크 프로그램(Go 도구, `esbuild`, `busybox`, 정적 musl 빌드)에 `Ring-1`이 동적 로더를 거쳐 진입하지 못하므로 `tear det exec`이 실행을 거부하고 심(shim) 아래의 `execve`는 `ENOTSUP`를 반환하지만, 그 두 번째 `execve` 검사가 심(shim)의 seccomp 트랩 일부이기 때문에 Docker 기본 seccomp 프로파일처럼 트랩을 설치할 수 없는 환경에서는 자식 프로세스가 여전히 실제 시계로 실행된다고 명시한다 [E5](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md).

문서는 시뮬레이터·에뮬레이터·실제 휴대전화 안의 앱은 `tear`가 직접 기동할 수 없고 파일 디스크립터도 상속받지 못하므로 호스트가 루프백 TCP(`--listen`)로 역접속(dial in)해 테스트를 진행한다고 설명한다 [E33](https://github.com/anomalyco/tear/blob/dev/README.md).

원문은 재현성을 가정하지 말고 고정 시드 묶음에서 정확한 시각을 두고 재현율을 측정하며 남은 비결정성을 숨기지 말고 보고하라고 요구한다 [E29](https://github.com/anomalyco/tear/blob/dev/PRINCIPLES.md).

이 원칙을 적용해 추론하면, 정량적 재현율이나 오버헤드 수치를 가정하기 어려운 경우 실제 도입 전에 대상 환경에서 고정 시드 묶음으로 재현율을 먼저 측정해 검토하는 편이 타당하다 [E29](https://github.com/anomalyco/tear/blob/dev/PRINCIPLES.md).

## 검증 계획

다음으로 PR 단계에서 경계 위반을 걸러 내는 다섯 가지 검증 기준을 살펴보자.

문서에 따르면 형제 API 우회 테스트(Sibling-Bypass Test)는 `Intl` 무인자 호출, `Temporal.Now`, `Date.prototype.constructor`, `node:vm`, `bun:sqlite`, `node:timers`, `Bun.fetch`, 네이티브 애드온으로 같은 비결정성에 도달할 수 있는지 점검하며, JS 단일 패치뿐 아니라 구조 분해·계산된 키·이름 있는 임포트를 놓치고 문자열 리터럴과 CommonJS 내보내기를 깨뜨리는 정규식 소스 치환(`onLoad` 훅의 `Bun.fetch` 치환 등)도 거부한다 [E23](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md).

원문은 제어 정당화 테스트(Control-Justification Test)가 모든 `Ring-3` 추가분에 `--schedule` 인터리빙·장애 주입, 인과적 의미론(`.unref()`, 정지, 다중 노드 `evict`, 감시 스택 추적), 실증된 `Gate-3` 벽, 명시적 `Gate-4` 거부 중 정확한 근거와 함께 `Ring-0`~`Ring-2`로 덮을 수 없다는 증명을 요구한다고 설명한다 [E24](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md).

문서는 통합 시계·시드 테스트의 규칙으로 `TEAR_SHM`에서 벗어날 수 있는 분리된 가상 시계나 임시 PRNG를 새로 도입하지 말라고 명시한다 [E25](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md).

원문은 의도적 버그·무누출 테스트(Planted-Bug & No-Silent-Leak Test)와 원칙 문서가 수정 없이는 실패하고 수정 후 동일 조건의 두 차례 재실행에서 차이 없이 통과하는 테스트를 요구하며, OS·하드웨어 벽에 부딪히면 조용한 누출을 허용하지 않고 크게 실패하거나 플랫폼 한계 목록에 기록하도록 규정한다 [E26](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md) [E30](https://github.com/anomalyco/tear/blob/dev/PRINCIPLES.md).

문서에 따르면 교차 링 교착·기아 테스트(Cross-Ring Deadlock & Starvation Test)는 `Ring-0`~`Ring-2`에서 시계·스레드풀·futex·네트워킹을 제한할 때 단일 스레드 워커 풀을 공유하는 호스트 IPC 읽기, `FUTEX_WAIT_BITSET` 가상 `abstime` 스핀, `CLONE_NEWNET`에 막힌 TCP CDP, 상호 대기 스케줄러가 발생하지 않는지 열린 호스트 IPC 채널·유휴 대기·`act` 내 워커 풀 `fs`/`crypto` 호출까지 종단 간 검증해야 한다 [E27](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md).

## 판단 기준

언제 런타임 내부 제어를 선택할까?

이상의 원문 근거를 바탕으로 추론하면, 다중 언어·네이티브 라이브러리가 섞인 환경에서 시계·엔트로피·파일시스템 메타데이터의 일관된 재현만 요구된다면 형제 API 우회 위험을 줄이는 `Ring-0`~`Ring-2` 네이티브 계층을 우선 검토할 수 있으나, 경쟁 순서 재정렬(`--schedule`)·`.unref()`·다중 노드 `evict`가 필요하거나 실증된 `Gate-3` 벽(원시 CPU `rdrand`·내부 C++ jitter 제약·사용자 공간 PRNG 캐시·`fs.watch` 커널 병합)이 확인되는 조건에서는 최소 `Ring-3` 심(shim)으로 전환하는 편이 타당하다 [E22](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md) [E16](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md) [E19](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md) [E20](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md) [E13](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md).

반대로 전환·거부 조건을 추론하면, 실증 없이 물리 API를 JS에서 패치한 경우나 업스트림 런타임이 내부 벽을 해결한 경우에는 해당 벽을 명시해 둔 최소 `Ring-3` 심(shim)을 제거하고 `Gate-2`로 되돌리는 편이 적절하며, Linux 정적 링크 바이너리는 `Gate-4`에 따라 일반적으로 명시 거부(`tear det exec` 실행 거부 및 심 아래 `execve`의 `ENOTSUP` 반환) 대상이지만 Docker 기본 seccomp 프로파일처럼 트랩을 설치할 수 없는 환경에서는 그 두 번째 `execve` 검사가 동작하지 않아 자식 프로세스가 실제 시계로 실행될 수 있는 한계를 별도로 구분해 판단해야 한다 [E5](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md) [E21](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md) [E13](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md).

또한 추론하면, 단일 런타임 안에서 능동 스케줄링과 장애 주입만 빠르게 실험하려는 경우에는 인호스트 제어가 단순할 수 있지만, 네이티브 애드온·SQLite 같은 C 라이브러리까지 동일 가상 시각(`TEAR_SHM`)으로 묶어야 하거나 JS 단일 패치로 형제 API 누출을 막기 어려운 조건이라면 OS·동적 로더 수준의 네이티브 경계를 병행하는 편이 일관성을 유지하기 유리하고, 반대로 모바일 시뮬레이터처럼 프로세스 디스크립터를 상속받을 수 없는 환경이라면 역접속 기반 호스트 어댑터 중심 설계로 전환하는 선택이 합리적이다 [E22](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md) [E33](https://github.com/anomalyco/tear/blob/dev/README.md).

## 결론

결국 원문 근거를 종합해 추론하면, 결정론적 시뮬레이션 테스트에서 OS 계층(`Ring-0`~`Ring-2`)과 런타임 내부(`Ring-3`)의 선택은 취향의 문제가 아니라 주변 물리 환경과 능동 제어·실증된 런타임 내부 제약(runtime limitations)의 경계를 나누는 규칙에 가깝며, 추후 실제 프로젝트에 적용할 때는 대상 바이너리의 동적/정적 링크 여부와 seccomp 허용 조건, 그리고 교착·기아 종단 간 테스트 결과를 먼저 확인한 뒤 결정하는 것이 바람직하다 [E22](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md) [E16](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md) [E27](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md) [E5](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md).
