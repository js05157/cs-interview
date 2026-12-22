---
layout: post
title: DispatcherServlet 요청 흐름
date: 2026-12-22 00:00:00 +0900
topic_id: spring-mvc
categories:
- Spring
tags:
- Spring-MVC
description: DispatcherServlet은 Spring MVC에서 요청을 받아 적절한 처리기로 연결하는 중심 Servlet입니다. 경로
  선택과 인자 변환, 컨트롤러 호출, 응답 처리의 협력 과정을 조정합니다.
permalink: /topics/spring-mvc/
github_url: https://github.com/js05157/cs-interview/blob/master/Spring/Spring-MVC/spring-mvc.md
content_type: cs
excerpt: ''
learning_format: five-section-v1
---

{% raw %}
## 정의

DispatcherServlet은 Spring MVC에서 요청을 받아 적절한 처리기로 연결하는 중심 Servlet입니다. 경로 선택과 인자 변환, 컨트롤러 호출, 응답 처리의 협력 과정을 조정합니다.

## 설명

그림을 따라 요청이 Servlet 필터를 지나 DispatcherServlet에 도착하는 흐름을 보세요. HandlerMapping은 대상과 interceptor를 찾고 HandlerAdapter는 인자 해석·바인딩 뒤 컨트롤러를 호출합니다. 반환값은 처리기에 따라 메시지 변환기로 본문을 만들거나 뷰를 선택하는 경로로 이어집니다.

RestController라고 모든 결과가 항상 JSON인 것은 아닙니다. 반환 타입과 콘텐츠 협상, 등록한 HttpMessageConverter가 함께 영향을 줍니다. 예외는 MVC의 HandlerExceptionResolver 경로로 처리될 수 있지만 DispatcherServlet 이전의 필터 실패는 그 밖에 있을 수 있습니다.

필터, HandlerInterceptor, AOP는 서로 다른 호출 경계입니다. 요청 오류를 조사할 때 보안 필터·매핑·인자 변환·업무 로직·직렬화 중 어디에서 실패했는지 나눠 봅니다. 엔티티를 응답으로 직접 노출하면 컨트롤러 반환 후에도 지연 로딩과 DB 접근이 발생할 수 있습니다.

![Servlet 필터, DispatcherServlet, 핸들러 매핑과 어댑터, 컨트롤러, 반환값 처리·변환기의 요청 처리 경계](https://raw.githubusercontent.com/js05157/cs-interview/master/blog/assets/diagrams/spring-mvc.svg?v=0ecb5843b729)

## 적용 예시

MockMvc로 경로·쿼리 인자의 정상 변환과 변환 실패 시 400 응답을 확인합니다. standalone 구성은 실제 서버의 모든 필터와 네트워크를 실행하는 시험은 아닙니다.

```java
package study;
import org.junit.jupiter.api.Test;
import org.springframework.web.bind.annotation.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
public class MvcTest {
  @RestController static class Controller {
    @GetMapping("/greet/{id}") String greet(@PathVariable("id") long id,@RequestParam("name") String name){return id+":"+name;}
  }
  @Test void resolvesArgumentsAndResponse()throws Exception{
    var mvc=MockMvcBuilders.standaloneSetup(new Controller()).build();
    mvc.perform(get("/greet/7").param("name","kim")).andExpect(status().isOk()).andExpect(content().string("7:kim"));
    mvc.perform(get("/greet/bad").param("name","kim")).andExpect(status().isBadRequest());
    mvc.perform(get("/greet/7")).andExpect(status().isBadRequest());
  }
}
```

`examples/spring-lab`(Java 17, Spring Boot 3.5.16)의 JUnit 예제입니다. 외부 서비스나 운영 DB 연결 없이 실행하며 문서와 실제 테스트 소스를 대조합니다. MockMvc에서 경로·쿼리 인자 변환과 실패 400을 확인합니다. standalone 구성은 실제 Servlet 컨테이너·모든 애플리케이션 필터를 검증하지 않습니다.

## 정리

DispatcherServlet은 요청 처리에 필요한 여러 구성 요소를 연결합니다. 매핑과 인자 해석, 컨트롤러, 반환값 처리는 각각 다른 단계입니다. 필터나 보안 실패까지 모두 컨트롤러 예외 처리 범위에 들어오는 것은 아닙니다. 실제 응답 직렬화까지 포함해 비용과 오류 위치를 확인해야 합니다.

## 꼬리 질문


<details class="cs-followup">
<summary>Q1. 컨트롤러가 반환했으면 DB 접근도 모두 끝났을까요?</summary>
<div class="cs-followup-answer">
<p>엔티티를 직렬화하며 지연 연관에 접근하면 추가 조회가 발생할 수 있습니다. 응답 DTO와 조회 계획, OSIV 설정을 함께 확인해야 합니다.</p>
</div>
</details>

<details class="cs-followup">
<summary>Q2. 필터에서 난 예외를 ControllerAdvice가 항상 처리할까요?</summary>
<div class="cs-followup-answer">
<p>MVC 진입 이전의 실패는 MVC 예외 해결 경계 밖일 수 있습니다. 해당 필터나 보안 계층의 실패 처리 경로를 확인해야 합니다.</p>
</div>
</details>

---

**참고 자료**

- [Spring Framework 6.2 공식 문서](https://docs.spring.io/spring-framework/reference/6.2/web/webmvc/mvc-servlet.html)

{% endraw %}
