---
layout: post
title: 요청 검증과 예외 응답
date: 2026-12-29 00:00:00 +0900
topic_id: spring-validation
categories:
- Spring
tags:
- Spring-MVC
description: 요청 검증은 입력을 객체로 변환한 뒤 선언한 제약을 만족하는지 확인하는 과정입니다. DTO의 형식 검증과 권한·재고·중복 같은
  업무 규칙 검사는 역할이 다릅니다.
permalink: /topics/spring-validation/
github_url: https://github.com/js05157/cs-interview/blob/master/Spring/Spring-MVC/spring-validation.md
content_type: cs
excerpt: ''
learning_format: five-section-v1
---

{% raw %}
## 정의

요청 검증은 입력을 객체로 변환한 뒤 선언한 제약을 만족하는지 확인하는 과정입니다. DTO의 형식 검증과 권한·재고·중복 같은 업무 규칙 검사는 역할이 다릅니다.

## 설명

먼저 JSON 해석과 타입 변환이 성공해야 제약을 검사할 수 있습니다. @Valid 등으로 Bean Validation을 연동하고 실패를 일관된 오류 본문으로 바꿉니다. 본문·바인딩·메서드 검증의 예외 경로는 구성과 버전에 따라 다를 수 있습니다.

NotNull은 값의 부재를 검사하지만 빈 문자열까지 막지는 않습니다. NotBlank는 공백 문자열도 다루며 중첩 객체는 검증 전파를 명시해야 합니다. 이메일 형식을 통과했다는 것은 실제 소유권이나 전달 가능성을 확인했다는 뜻이 아닙니다.

오류 응답에는 안정적인 코드와 필요한 정보만 넣고 비밀번호·토큰 같은 거절 값을 복사하지 않습니다. 두 요청이 동시에 중복 조회를 통과할 수도 있으므로 저장 경쟁은 DB 유일 제약과 충돌 정책으로 다룹니다. DTO 검증이 인가나 DB 무결성을 대신하지는 않습니다.

## 적용 예시

정상 이메일과 공백 입력을 보내 정상 경로와 안전한 ProblemDetail 응답을 검사합니다. 주소 소유권이나 동시 가입 경쟁을 검증하는 예제는 아닙니다.

```java
package study;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.junit.jupiter.api.Test;
import org.springframework.http.*;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
public class ValidationTest {
  record Input(@NotBlank @Email String email){}
  @RestController static class Controller {@PostMapping("/signup") String signup(@Valid @RequestBody Input in){return "ok";}}
  @RestControllerAdvice static class Advice {
    @ExceptionHandler(MethodArgumentNotValidException.class) ProblemDetail invalid(){return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST,"invalid input");}
  }
  @Test void validatesBody()throws Exception{
    var mvc=MockMvcBuilders.standaloneSetup(new Controller()).setControllerAdvice(new Advice()).build();
    mvc.perform(post("/signup").contentType(MediaType.APPLICATION_JSON).content("""
      {"email":"a@example.com"}
      """))
      .andExpect(status().isOk());
    mvc.perform(post("/signup").contentType(MediaType.APPLICATION_JSON).content("""
      {"email":" "}
      """))
      .andExpect(status().isBadRequest()).andExpect(jsonPath("$.detail").value("invalid input"));
  }
}
```

`examples/spring-lab`(Java 17, Spring Boot 3.5.16)의 JUnit 예제입니다. 외부 서비스나 운영 DB 연결 없이 실행하며 문서와 실제 테스트 소스를 대조합니다. 정상·공백 이메일 입력과 안전한 오류 본문을 확인합니다. 실제 이메일 소유권·전달 가능성·중복 가입 경쟁은 검사하지 않습니다.

## 정리

입력 변환과 제약 검사는 서로 다른 단계입니다. 적절한 제약으로 형식을 확인하고 클라이언트가 처리할 수 있는 오류 계약을 제공합니다. 업무 규칙과 권한, 동시 저장의 무결성은 각 경계에서 추가로 지켜야 합니다. 실패 응답과 로그에도 민감한 원문을 노출하지 않아야 합니다.

## 꼬리 질문


<details class="cs-followup">
<summary>Q1. NotNull을 통과한 이름이 빈 문자열일 수도 있을까요?</summary>
<div class="cs-followup-answer">
<p>null이 아닌 빈 문자열은 통과할 수 있습니다. 공백까지 허용하지 않으려면 NotBlank 등 실제 입력 계약에 맞는 제약을 선택해야 합니다.</p>
</div>
</details>

<details class="cs-followup">
<summary>Q2. 중복 이메일을 조회해 거절하면 유일 제약은 없어도 될까요?</summary>
<div class="cs-followup-answer">
<p>동시에 들어온 요청이 모두 사전 조회를 통과할 수 있습니다. DB 제약과 충돌 응답으로 최종 저장 경쟁을 처리해야 합니다.</p>
</div>
</details>

---

**참고 자료**

- [Spring Framework 6.2 공식 문서](https://docs.spring.io/spring-framework/reference/6.2/core/validation/beanvalidation.html)
- [Spring Framework 6.2 공식 문서](https://docs.spring.io/spring-framework/reference/6.2/web/webmvc/mvc-controller/ann-validation.html)

{% endraw %}
