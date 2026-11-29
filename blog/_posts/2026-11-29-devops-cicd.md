---
layout: post
title: CI/CD와 배포 파이프라인
date: 2026-11-29 00:00:00 +0900
topic_id: devops-cicd
categories:
- DevOps
tags:
- Delivery
description: CI는 변경을 자주 통합하고 빌드·테스트로 피드백을 받는 과정입니다. 지속적 전달은 배포 가능한 산출물을 유지하고 지속적 배포는
  검증된 변경을 운영까지 자동 반영하는 정책을 포함합니다.
permalink: /topics/devops-cicd/
github_url: https://github.com/js05157/cs-interview/blob/master/DevOps/Delivery/devops-cicd.md
content_type: cs
excerpt: ''
learning_format: five-section-v1
---

{% raw %}
## 정의

CI는 변경을 자주 통합하고 빌드·테스트로 피드백을 받는 과정입니다. 지속적 전달은 배포 가능한 산출물을 유지하고 지속적 배포는 검증된 변경을 운영까지 자동 반영하는 정책을 포함합니다.

## 설명

소스 SHA와 빌드 입력을 고정하고 테스트한 산출물에 식별자를 붙입니다. 그 산출물을 환경 사이에서 승격하면 환경별 재빌드로 다른 파일이 생길 위험을 줄일 수 있습니다. 캐시는 빌드를 빠르게 하는 도구이며 검증된 최종 산출물 자체와는 다릅니다.

검증 대상인 PR 코드는 운영 비밀과 쓰기 권한을 자동으로 받아서는 안 됩니다. 실행 주체의 최소 권한과 외부 Action 버전, 보호 환경을 검토합니다. 테스트 통과와 운영 배포 승인은 각각의 정책으로 정합니다.

어느 단계가 외부 상태를 바꿨는지 기록하고 실패·중단·관측·복구 기준을 마련합니다. 앱을 되돌려도 DB 변경과 메시지·외부 부작용이 함께 되돌아가지는 않습니다. 데이터 호환성과 롤백 또는 전진 복구를 산출물 검증에 함께 연결합니다.

## 적용 예시

명시적 수동 트리거와 읽기 권한만 가진 Java 검증 YAML을 정적으로 검사합니다. 문서의 예제를 실제 workflow로 등록하지 않으며 CS 게시 예약을 활성화하지도 않습니다.

```yaml
name: Example Java verification
on:
  workflow_dispatch:
permissions:
  contents: read
jobs:
  verify:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: examples/spring-lab
    steps:
      - uses: actions/checkout@v6
        with:
          persist-credentials: false
      - uses: actions/setup-java@v5
        with:
          distribution: temurin
          java-version: "17"
      - run: mvn -B verify
```

설명용 YAML의 구문·읽기 권한·명시적 수동 트리거·실습 경로를 검사합니다. .github/workflows에 등록하거나 Actions를 실행하지 않습니다. 동일 실습의 Maven 테스트는 로컬에서 실행했으며 실제 적용 시 외부 Action은 검토한 commit SHA 고정을 검토합니다.

## 정리

CI/CD는 변경 검증과 식별 가능한 산출물, 배포 정책을 연결합니다. 테스트한 산출물을 재사용하고 신뢰 경계에 맞게 권한을 제한해야 합니다. 캐시 적중이나 테스트 성공만으로 운영 반영까지 승인되는 것은 아닙니다. 이미 수행한 외부 변경과 데이터 호환성을 기록해 복구 방법을 정해야 합니다.

## 꼬리 질문


<details class="cs-followup">
<summary>Q1. 검증 후 환경마다 다시 빌드해도 같은 산출물일까요?</summary>
<div class="cs-followup-answer">
<p>의존성·도구·시간 차이로 결과가 달라질 수 있습니다. 소스 SHA와 빌드 입력을 기록하고 검증한 산출물의 승격을 검토해야 합니다.</p>
</div>
</details>

<details class="cs-followup">
<summary>Q2. PR 테스트에 운영 Secret을 항상 제공해도 될까요?</summary>
<div class="cs-followup-answer">
<p>검증 대상 코드 자체가 비밀을 읽거나 외부로 보낼 수 있습니다. 신뢰 경계와 필요한 권한을 분리해야 합니다.</p>
</div>
</details>

---

**참고 자료**

- [GitHub Java 설정 Action](https://github.com/actions/setup-java)
- [GitHub Actions Secret 경계](https://docs.github.com/en/actions/security-for-github-actions/security-guides/using-secrets-in-github-actions)

{% endraw %}
