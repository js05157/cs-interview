# 홈페이지 잔디 갱신 · 2026-12-18

일일 게시의 대상 선택 이후 공개 GitHub 기여 데이터를 자동 갱신합니다. 달력 변경은 같은 개인 계정으로 커밋·배포하며, 하루 신규 1편 제한·분야 순환·실패 복구를 유지합니다. CS 전체 게시가 끝나도 달력 변경이 있으면 사이트만 갱신합니다. 조회 실패 시 이전 데이터를 보존합니다. [홈·활동 변경과 검증](HOME_ACTIVITY.md)을 참고합니다.

# 자동 게시 운영 · 2026-11-04

## 최신 정책: 사용자 커밋·분야 순환

사용자가 커밋 계정 변경과 분야별 순환 게시를 승인했습니다. 앞으로 자동화가 만드는 커밋은 config/publisher.json의 commit_identity에 지정한 `Sumin Yeom <jss05157@naver.com>`을 작성자·커미터로 사용합니다. 이 이메일은 연결된 GitHub js05157 프로필 및 기존 사용자 커밋의 계정 연결로 확인했습니다. push 인증은 기존 GITHUB_TOKEN이며 CONTENT_REPO_TOKEN은 읽기 전용을 유지합니다. 과거 봇 커밋은 다시 쓰지 않습니다. 기여 그래프는 GitHub 집계에 따라 반영되므로 변경 검증과 잔디 표시 시점을 구분합니다.

selection_strategy=category-round-robin: 운영체제 → 네트워크 → 데이터베이스 → Java → Spring/JPA → 자료구조 → 알고리즘 → 소프트웨어 아키텍처 → DevOps → 데이터 엔지니어링 순환입니다. 마지막 신규 글의 분야 다음부터 선택합니다. 분야별 다음 미게시 글은 원래 큐 순서대로 고르며 선행 글이 세 플랫폼에서 모두 완료되어야 합니다. 선행 글이 준비되지 않은 분야는 유예하고, 그 분야의 뒤 글을 먼저 게시하지 않습니다. 남은 글이 없는 분야는 건너뜁니다. 원래 비공개 카탈로그·큐·publish_order는 학습 기준으로 보존합니다.

미완료 복구 → 같은 한국 날짜의 신규 제한 → 분야 순환 순으로 적용합니다. 복구는 이전 ID·날짜를 유지하고 새 순환 차례를 소비하지 않습니다. 전부 완료되면 중단하고, 남은 글이 모두 선행 관계로 막히면 오류로 중단합니다. 2026-11-04 기준 기존 공개 7편은 운영체제이며 남은 93편을 실제 게시 없이 전부 모의 실행해 누락·중복·선행 위반이 없음을 확인했습니다. 다음 예약 후보는 2026-11-05 네트워크의 TCP/IP 계층과 패킷 흐름, 그다음 DB·Java·Spring 순입니다. 예약 시각은 기존 매일 10:30 KST를 유지합니다.

아래는 최초 활성화 당시의 기록입니다.

사용자가 기존 CS 학습 자료의 자동화 실행을 승인했습니다. 검증 완료된 기존 100편을 순서대로 GitHub·Notion·GitHub Pages에 하루 신규 1편씩 게시합니다. 최초 공개된 글은 원래 ID·날짜·본문·URL을 보존합니다.

현재 단계: 실제 첫 추가 게시·검증 완료, Repository Variable `CS_AUTO_PUBLISH=true` 활성화 및 재조회 확인. 2026-10-30 기준 공개 2편, 미게시 98편입니다.

## 활성화 검증 결과

- 승인 정책 커밋 `e921d81`: 로컬 Python 테스트 76개, 기존 100편 원문 검사 통과.
- [CI 40899609101](https://github.com/js05157/cs-interview/actions/runs/40899609101)와 [dry-run 40899605320](https://github.com/js05157/cs-interview/actions/runs/40899605320) 성공.
- [실제 게시 40899711673](https://github.com/js05157/cs-interview/actions/runs/40899711673): publish/build/deploy/record 모두 성공. 신규 글은 기존 순서 2번 컨텍스트 스위칭 1편입니다. 첫 글 상태·본문·날짜·URL은 보존했습니다.
- [GitHub 원문](https://github.com/js05157/cs-interview/blob/master/Operating-System/Process/os-context-switch.md), [Notion](https://www.notion.so/40847f4c2c25817f82c6e33b7442fba3), [블로그](https://js05157.github.io/cs-interview/topics/os-context-switch/) 확인. 원문·README·Jekyll 원본·상태 일치, Notion의 기존 부모/분야/Process 계층과 다섯 절·질문 토글·청크 fingerprint 확인. 실제 블로그·CSS/JS·SVG·검색 인덱스·글 목록 HTTP 200.
- 같은 2026-10-30 날짜 선택은 `daily-limit`로 신규 게시 차단. 다음 한국 날짜의 선택은 원래 순서 3번이며 실제 추가 게시 없이 조회만 했습니다.
- 다음 예약 확인은 2026-10-30 10:30 KST지만 오늘 신규 글을 이미 게시해 건너뜁니다. 다음 신규 게시 대상 시점은 2026-10-31 10:30 KST입니다. 미래 예약의 실제 실행은 아직 관측하지 않았습니다.

## 범위와 일정

- 기존 `Daily CS publisher`의 매일 10:30, `Asia/Seoul` 예약을 사용합니다. 실행 지연·누락 가능성이 있으므로 정각 완료를 보장하지 않습니다.
- `config/publication_policy.json`에 고정된 기존 100개 주제만 허용합니다. 아직 공개하지 않은 ID 목록은 복사하지 않고 ID SHA-256 허용 목록을 사용합니다. 이는 암호화가 아니며 승인 범위를 고정하기 위한 방식입니다. 미래에 추가한 주제는 별도 승인·정책 갱신이 필요합니다.
- 같은 한국 날짜에 신규 1개까지만 처리합니다. 수동 실행도 그날의 신규 1개로 계산합니다. 미완료 플랫폼은 기존 ID·날짜로 먼저 복구합니다.
- 전체 대기열 완료 후 신규 게시를 중단합니다. OpenAI API·유료 서비스를 사용하지 않습니다.

## 실행과 중지

예약 게이트는 Repository Variable `CS_AUTO_PUBLISH=true`입니다. 중지는 Settings → Secrets and variables → Actions → Variables에서 값을 `false`로 바꿉니다. Secret이 아닌 Variable입니다. 워크플로 자체를 수정하거나 토큰 권한을 확대할 필요가 없습니다.

수동 확인은 Actions → Daily CS publisher → Run workflow → `dry-run`을 사용합니다. 실제 수동 게시·복구는 `publish`이며 같은 날짜의 신규 중복을 차단합니다. 실패 시 상태를 삭제하거나 다른 주제를 선택하지 말고 [운영 복구 절차](OPERATIONS.md)를 따릅니다. 수동 publish는 예약 게이트가 false여도 실행되므로 필요한 경우에만 사용합니다.

CONTENT_REPO_TOKEN은 비공개 원문 읽기 전용을 유지합니다. 공개 파일·상태 push는 워크플로의 GITHUB_TOKEN이 수행합니다. Notion은 기존 부모 페이지의 분야→세부분야→주제 계층을 사용하고 게시 전 인증·부모 ID/제목·활성 상태를 확인합니다.
