---
layout: post
title: Spring Boot 자동 설정
date: 2026-12-12 00:00:00 +0900
topic_id: spring-boot-autoconfig
categories:
- Spring
tags:
- Spring-Boot
description: Spring Boot 자동 설정은 클래스패스와 설정 값, 기존 Bean 등의 조건을 보고 기본 구성을 제공하는 기능입니다.
  조건에 맞는 구성을 선택하므로 starter가 있다고 모든 Bean이 무조건 생기지는 않습니다.
permalink: /topics/spring-boot-autoconfig/
github_url: https://github.com/js05157/cs-interview/blob/master/Spring/Spring-Boot/spring-boot-autoconfig.md
content_type: cs
excerpt: ''
learning_format: five-section-v1
---

{% raw %}
## 정의

Spring Boot 자동 설정은 클래스패스와 설정 값, 기존 Bean 등의 조건을 보고 기본 구성을 제공하는 기능입니다. 조건에 맞는 구성을 선택하므로 starter가 있다고 모든 Bean이 무조건 생기지는 않습니다.

## 설명

자동 설정 후보를 가져온 뒤 클래스 존재나 특정 Bean의 부재 같은 조건을 평가합니다. 예를 들어 기본 Bean을 제공하되 사용자가 같은 역할의 Bean을 등록하면 특정 구성이 물러날 수 있습니다. 이를 back-off라고 부릅니다.

컴포넌트 스캔은 지정 패키지의 컴포넌트를 찾는 기능이며 자동 설정의 후보·조건 체계와 다릅니다. 원하는 Bean이 없으면 조건 평가 보고서와 실제 컨텍스트를 확인합니다. 웹 애플리케이션 유형이나 프로퍼티 차이도 적용 결과를 바꿀 수 있습니다.

자동 설정의 적용 순서를 모든 Bean의 인스턴스 생성 순서로 읽지 않습니다. 문제를 해결하려고 일괄 제외하기 전에 미적용 조건과 의존성 충돌을 찾습니다. 버전별 기본값이 달라질 수 있으므로 이 실습의 Boot 3.5.16 범위와 업그레이드 검사를 구분합니다.

## 적용 예시

작은 컨텍스트에서 Jackson의 기본 ObjectMapper 생성과 사용자 Bean 등록 후 back-off를 비교합니다. 한 자동 설정의 조건을 격리하여 확인하는 예제입니다.

```java
package study;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.boot.autoconfigure.AutoConfigurations;
import org.springframework.boot.autoconfigure.jackson.JacksonAutoConfiguration;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import static org.assertj.core.api.Assertions.assertThat;
public class AutoConfigTest {
  @Test void defaultsAndBackoff(){
    var runner=new ApplicationContextRunner().withConfiguration(AutoConfigurations.of(JacksonAutoConfiguration.class));
    runner.run(c->assertThat(c).hasSingleBean(ObjectMapper.class));
    ObjectMapper custom=new ObjectMapper();
    runner.withBean("customMapper",ObjectMapper.class,()->custom)
      .run(c->assertThat(c.getBean(ObjectMapper.class)).isSameAs(custom));
  }
}
```

`examples/spring-lab`(Java 17, Spring Boot 3.5.16)의 JUnit 예제입니다. 외부 서비스나 운영 DB 연결 없이 실행하며 문서와 실제 테스트 소스를 대조합니다. Jackson 자동 Bean의 생성과 사용자 Bean 등록 시 back-off를 확인합니다. 모든 자동 설정 조건을 포괄하지 않습니다.

## 정리

자동 설정은 조건이 맞을 때 기본 인프라 구성을 제공하는 기능입니다. 클래스패스와 프로퍼티, 사용자 Bean이 적용 여부에 영향을 줍니다. 컴포넌트 스캔과 구분하고 조건 평가 보고서로 원인을 확인해야 합니다. 버전을 올릴 때도 작은 컨텍스트 검사로 기본 동작의 변화를 확인하는 것이 좋습니다.

## 꼬리 질문


<details class="cs-followup">
<summary>Q1. starter를 넣었는데 원하는 Bean이 없다면 무엇부터 볼까요?</summary>
<div class="cs-followup-answer">
<p>필요한 클래스·프로퍼티·기존 Bean 등 실제 적용 조건을 확인합니다. 조건 평가 보고서와 컨텍스트를 함께 보면 적용되지 않은 이유를 좁힐 수 있습니다.</p>
</div>
</details>

<details class="cs-followup">
<summary>Q2. 사용자 Bean 하나를 추가했는데 기본 Bean이 사라질 수 있을까요?</summary>
<div class="cs-followup-answer">
<p>특정 자동 설정은 기존 Bean이 없다는 조건으로 동작합니다. 사용자 Bean이 그 조건을 바꾸는지 작은 컨텍스트 테스트로 확인할 수 있습니다.</p>
</div>
</details>

---

**참고 자료**

- [Boot 3.5 자동 설정](https://docs.spring.io/spring-boot/3.5/reference/using/auto-configuration.html)

{% endraw %}
