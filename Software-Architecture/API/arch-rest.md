# REST API 자원 설계

## 정의

REST는 자원과 그 표현을 중심으로 클라이언트와 서버가 상호작용하도록 정한 아키텍처 스타일입니다. 무상태·캐시·균일 인터페이스 등의 제약을 가지며 URL을 명사로 만들고 JSON을 주는 것만으로 완성되지는 않습니다.

## 설명

자원은 URI로 식별하고 요청 메서드와 헤더는 어떤 상호작용을 원하는지 표현합니다. 서버는 상태 코드와 헤더, 자원 표현을 응답합니다. REST의 균일 인터페이스에는 클라이언트가 이어갈 전이를 표현하는 하이퍼미디어도 포함되므로 일부만 적용한 HTTP API와 범위를 구분합니다.

무상태는 요청을 이해하는 데 이전 요청의 서버 세션 문맥에 의존하지 않는다는 제약입니다. 주문 DB나 인증이 없어야 한다는 뜻은 아닙니다. 캐시 가능 여부와 조건부 요청도 응답 계약으로 정합니다.

GET의 안전성은 의도한 업무 변경을 요청하지 않는 성질이고 PUT·DELETE의 멱등성은 반복의 의도한 효과가 같은 성질입니다. 응답 코드가 항상 같을 필요는 없고 PATCH는 변경 방식에 따라 다릅니다. 동시 갱신은 ETag와 If-Match 같은 조건으로 오래된 표현의 덮어쓰기를 감지할 수 있지만 인가를 대신하지는 않습니다.

## 적용 예시

같은 자원을 조회하는 GET과 교체하는 PUT 요청을 JDK HttpClient로 구성합니다. 네트워크 전송 없이 요청 형태를 검사하므로 서버의 실제 멱등성이나 REST 준수 여부를 증명하지 않습니다.

```java
import java.net.URI;
import java.net.http.HttpRequest;
public class RestContractDemo {
  public static void main(String[] args){
    URI resource=URI.create("https://example.invalid/orders/42");
    var read=HttpRequest.newBuilder(resource).GET().header("Accept","text/plain").build();
    var replace=HttpRequest.newBuilder(resource).PUT(HttpRequest.BodyPublishers.ofString("PAID"))
      .header("Content-Type","text/plain").build();
    assert read.method().equals("GET")&&replace.method().equals("PUT");
    assert read.uri().equals(replace.uri());
    assert replace.headers().firstValue("Content-Type").orElseThrow().equals("text/plain");
  }
}
```

JDK 17에서 동일 자원의 조회·교체 요청 구성을 확인합니다. example.invalid로 실제 요청을 보내지 않으며 서버의 안전성·멱등성·REST 준수를 증명하는 테스트는 아닙니다.

## 정리

자원 설계는 URI 모양뿐 아니라 표현과 상호작용의 계약을 정하는 일입니다. HTTP의 안전성과 멱등성은 응답 문자열이 아니라 의도한 효과로 판단합니다. 무상태는 DB나 인증의 부재를 의미하지 않습니다. 캐시와 동시 갱신, 업무 전이를 함께 설계하고 적용한 REST 제약의 범위를 분명히 해야 합니다.

## 꼬리 질문

### Q1. DELETE가 처음에는 성공하고 다음에는 404여도 멱등일까요?

반복 요청의 의도한 삭제 효과가 같다면 멱등일 수 있습니다. 응답 코드가 같은지는 멱등성의 필수 조건이 아닙니다.

### Q2. If-Match가 있으면 수정 권한 검사는 생략할까요?

조건부 갱신은 오래된 버전으로 덮어쓰는 문제를 다룹니다. 누가 수정할 수 있는지는 별도의 인증·인가 계약입니다.

---

**참고 자료**

- [RFC 9110 HTTP 의미](https://www.rfc-editor.org/rfc/rfc9110.html)
- [Fielding REST 원문](https://ics.uci.edu/~fielding/pubs/dissertation/rest_arch_style.htm)
