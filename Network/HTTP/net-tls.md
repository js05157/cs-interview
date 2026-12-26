# HTTPS와 TLS 인증

## 정의

HTTPS는 HTTP 통신에 TLS의 암호화와 무결성·상대 인증 기능을 사용하는 방식입니다. 내용을 숨기는 것뿐 아니라 기대한 서버와 통신하는지 확인하는 것이 중요합니다.

## 설명

일반적인 TLS 1.3 인증서 기반 연결에서는 키 교환 정보를 바탕으로 통신에 사용할 키를 만들고 인증서와 증명으로 상대를 확인합니다. 클라이언트는 신뢰 체인·유효 기간·접속할 서비스 이름 등을 검증합니다. 인증서가 믿을 만한 기관에서 왔어도 이름이 다르면 기대한 서비스라고 볼 수 없습니다.

인증서 공개키로 모든 HTTP 본문을 직접 암호화하는 것은 아닙니다. 상대 인증·키 교환·대칭키 기반 데이터 보호의 역할을 구분해야 합니다.

TLS 종료 프록시의 뒤쪽 연결은 별도 보안 구간입니다. HTTPS도 사용자 권한 검사나 안전한 로그 처리를 대신하지 않으며, 0-RTT 같은 모드에는 재실행 안전성 검토가 더 필요합니다.

## 적용 예시

직접 SSLSocket을 설정할 때 HTTPS 서비스 이름 검증 옵션을 지정하는 기존 Java 예제입니다. 외부 연결 없이 설정만 확인하므로 인증서나 핸드셰이크 성공 시험과 구분합니다.

```java
import javax.net.ssl.*;

public class TlsParametersDemo {
    public static void main(String[] args) throws Exception {
        SSLSocketFactory factory = (SSLSocketFactory) SSLSocketFactory.getDefault();
        try (SSLSocket socket = (SSLSocket) factory.createSocket()) {
            SSLParameters parameters = socket.getSSLParameters();
            parameters.setEndpointIdentificationAlgorithm("HTTPS");
            socket.setSSLParameters(parameters);
            if (!"HTTPS".equals(socket.getSSLParameters().getEndpointIdentificationAlgorithm())) {
                throw new AssertionError("service identity verification missing");
            }
        }
    }
}
```

직접 SSLSocket을 구성할 때 HTTPS 서비스 이름 검증을 지정하는 예제입니다. 외부 연결을 하지 않으며 인증서 체인이나 핸드셰이크 성공을 테스트한 것이 아닙니다. 일반적인 HTTP 클라이언트는 표준 구현의 기본 검증을 유지하고 신뢰 검사를 우회하는 코드를 넣지 않습니다.

## 정리

HTTPS는 전송 내용과 연결 상대를 보호하는 TLS를 사용합니다. 올바른 상대 인증에는 인증서의 신뢰와 서비스 이름의 확인이 함께 필요합니다. 프록시가 연결을 종료하면 이후 구간의 보호도 별도로 봐야 합니다. 전송 보안이 갖춰져도 애플리케이션의 인증·인가 책임은 남습니다.

## 꼬리 질문

### Q1. 신뢰 체인 검증에 성공하면 호스트 이름은 확인하지 않아도 될까요?

아닙니다. 믿을 수 있는 인증서라도 다른 서비스의 이름일 수 있어 접속하려는 이름과 일치하는지 확인해야 합니다.

### Q2. 인증서 오류를 없애려고 검증을 꺼도 될까요?

기대한 서버가 아닌 상대도 허용할 수 있으므로 해결책으로 삼으면 안 됩니다. 만료·이름·체인·신뢰 저장소와 시각 등 실제 원인을 확인해야 합니다.

---

**참고 자료**

- [RFC 8446: TLS 1.3](https://www.rfc-editor.org/rfc/rfc8446.html)
- [RFC 9525: Service Identity in TLS](https://www.rfc-editor.org/rfc/rfc9525.html)
