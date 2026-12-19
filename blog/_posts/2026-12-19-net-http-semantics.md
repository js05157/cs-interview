---
layout: post
title: HTTP 메서드와 상태 코드
date: 2026-12-19 00:00:00 +0900
topic_id: net-http-semantics
categories:
- Network
tags:
- HTTP
description: HTTP 메서드는 요청이 어떤 일을 하려는지 나타내고, 상태 코드는 서버가 그 요청을 어떻게 처리했는지 알립니다. 안전성·멱등성
  같은 의미를 함께 이해해야 올바른 API와 재시도 정책을 만들 수 있습니다.
permalink: /topics/net-http-semantics/
github_url: https://github.com/js05157/cs-interview/blob/master/Network/HTTP/net-http-semantics.md
content_type: cs
excerpt: ''
learning_format: five-section-v1
---

{% raw %}
## 정의

HTTP 메서드는 요청이 어떤 일을 하려는지 나타내고, 상태 코드는 서버가 그 요청을 어떻게 처리했는지 알립니다. 안전성·멱등성 같은 의미를 함께 이해해야 올바른 API와 재시도 정책을 만들 수 있습니다.

## 설명

GET의 안전성은 요청한 의미가 읽기 중심이라는 뜻입니다. 운영 로그 같은 부수 효과까지 전혀 없다는 뜻은 아닙니다. PUT·DELETE의 멱등성은 같은 요청을 반복해도 의도된 최종 효과가 같다는 성질이며 응답 코드의 동일성과는 다릅니다.

POST 주문 생성의 응답을 잃고 다시 보내면 새 주문이 생길 수 있습니다. 멱등 키나 결과 조회로 중복을 다루되 POST 자체의 기본 보장이라고 가정하지 않습니다.

상태 코드도 업무의 실제 단계를 표현해야 합니다. 201은 생성, 202는 접수, 204는 본문 없는 성공을 뜻합니다. 401의 인증 요구, 403의 거부, 409의 상태 충돌을 모두 200이나 500으로 뭉개지 말고 오류 본문과 함께 정합니다.

## 적용 예시

JDK 내장 로컬 서버를 호출해 응답 상태와 본문을 확인합니다. 실제 서비스의 인증·인가나 전체 오류 정책을 구현한 예제는 아닙니다.

```java
import com.sun.net.httpserver.HttpServer;
import java.net.*;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.time.Duration;

public class HttpStatusDemo {
    public static void main(String[] args) throws Exception {
        InetAddress host = InetAddress.getLoopbackAddress();
        HttpServer server = HttpServer.create(new InetSocketAddress(host, 0), 0);
        server.createContext("/health", exchange -> {
            byte[] body = "ok".getBytes(StandardCharsets.UTF_8);
            exchange.sendResponseHeaders(200, body.length);
            try (var output = exchange.getResponseBody()) { output.write(body); }
        });
        server.start();
        try {
            URI uri = new URI("http", null, host.getHostAddress(), server.getAddress().getPort(),
                              "/health", null, null);
            HttpRequest request = HttpRequest.newBuilder(uri).timeout(Duration.ofSeconds(5)).GET().build();
            HttpResponse<String> response = HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() != 200 || !response.body().equals("ok")) throw new AssertionError();
        } finally { server.stop(0); }
    }
}
```

JDK 내장 서버로 로컬 응답 상태·본문을 검증합니다. 운영 서버의 인증·라우팅·오류 정책까지 구현한 예제는 아닙니다.

## 정리

HTTP는 메서드와 상태·헤더로 요청과 응답의 의미를 전달합니다. 멱등성은 반복한 업무 효과에 대한 성질이며 같은 응답을 보장하는 말이 아닙니다. 접수와 완료도 구분해야 클라이언트가 올바르게 후속 동작을 정할 수 있습니다. 재시도는 메서드 이름만이 아니라 업무의 중복 위험과 실패 상황을 함께 보고 결정합니다.

## 꼬리 질문


<details class="cs-followup">
<summary>Q1. 두 번째 DELETE가 404라면 첫 삭제와 멱등성이 깨진 걸까요?</summary>
<div class="cs-followup-answer">
<p>그렇지 않을 수 있습니다. 최종적으로 해당 자원이 없다는 의도된 효과가 같다면 응답 코드가 달라도 멱등일 수 있습니다.</p>
</div>
</details>

<details class="cs-followup">
<summary>Q2. 202 응답을 받으면 처리가 끝났다고 표시해도 될까요?</summary>
<div class="cs-followup-answer">
<p>202는 처리 접수를 뜻하며 완료를 보장하지 않습니다. 결과 조회나 후속 알림으로 실제 완료를 확인할 수 있는 계약이 필요합니다.</p>
</div>
</details>

---

**참고 자료**

- [RFC 9110: HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html)
- [Java 17 HttpClient API](https://docs.oracle.com/en/java/javase/17/docs/api/java/net/http/HttpClient.html)

{% endraw %}
