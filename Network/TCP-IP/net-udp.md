# UDP와 전송 계층 선택

## 정의

UDP는 IP 위에서 포트와 데이터그램 단위 전달을 제공하는 전송 프로토콜입니다. TCP처럼 자체 연결 수립·순서 있는 스트림·재전송을 제공하지 않아 필요한 기능을 상위 프로토콜이 설계합니다.

## 설명

TCP 바이트 스트림과 달리 UDP는 데이터그램 경계가 있습니다. 그러나 도착 순서·중복·손실을 UDP 자체가 해결해 주지는 않고, 수신 버퍼가 작으면 데이터그램이 잘릴 수 있습니다. 큰 데이터그램은 MTU와 단편화도 고려해야 합니다.

UDP 소켓의 connect는 기본 상대 등을 지정하는 API 동작입니다. TCP의 SYN 교환이 생기는 것은 아닙니다. QUIC처럼 UDP 위에 손실 복구·보안·신뢰성 있는 스트림을 제공할 수도 있으므로 UDP 기반 서비스가 언제나 비신뢰적인 것도 아닙니다.

오래된 데이터의 가치가 낮은 실시간 기능에서는 필요한 복구 범위를 고를 수 있습니다. 그래도 인증·크기 한도·혼잡과 증폭 공격 가능성에 대한 책임은 남습니다.

## 적용 예시

로컬 루프백에서 데이터그램 한 개를 보내고 수신 길이만큼 읽습니다. 수신 대기에는 시간 제한을 두며 인터넷의 손실률이나 지연을 보장하는 시험은 아닙니다.

```java
import java.net.*;
import java.nio.charset.StandardCharsets;

public class DatagramDemo {
    public static void main(String[] args) throws Exception {
        InetAddress loopback = InetAddress.getLoopbackAddress();
        try (DatagramSocket receiver = new DatagramSocket(0, loopback);
             DatagramSocket sender = new DatagramSocket(0, loopback)) {
            receiver.setSoTimeout(5000);
            byte[] data = "ping".getBytes(StandardCharsets.UTF_8);
            sender.send(new DatagramPacket(data, data.length, loopback, receiver.getLocalPort()));
            DatagramPacket incoming = new DatagramPacket(new byte[64], 64);
            receiver.receive(incoming);
            String value = new String(incoming.getData(), incoming.getOffset(),
                                      incoming.getLength(), StandardCharsets.UTF_8);
            if (!value.equals("ping")) throw new AssertionError(value);
        }
    }
}
```

로컬 루프백에서 단일 데이터그램을 확인합니다. 이 테스트가 인터넷 경로의 무손실·순서·지연을 보장하지는 않습니다. 실제 수신 길이만 해석하고 대기에는 시간 제한을 둡니다.

## 정리

UDP는 데이터그램 경계와 단순한 전달 기능을 제공합니다. 손실·순서·재전송 등 필요한 보장은 상위 계층이 추가해야 합니다. 유연성이 있는 대신 크기와 혼잡·보안의 설계 책임도 커집니다. 단순히 TCP보다 빠를 것이라는 이유보다는 실제 데이터의 지연과 복구 요구에 맞춰 선택해야 합니다.

## 꼬리 질문

### Q1. UDP에 데이터그램 경계가 있으니 버퍼가 작아도 전체 메시지를 받을까요?

아닙니다. 수신 버퍼가 충분하지 않으면 잘릴 수 있어 크기와 실제 수신 길이를 확인해야 합니다.

### Q2. HTTP/3이 UDP 위에 있으니 요청 데이터의 손실을 그대로 방치할까요?

그렇지 않습니다. HTTP/3은 UDP 위의 QUIC이 제공하는 신뢰성 있는 스트림과 손실 복구를 사용합니다.

---

**참고 자료**

- [RFC 768: UDP](https://www.rfc-editor.org/rfc/rfc768.html)
- [RFC 9000: QUIC](https://www.rfc-editor.org/rfc/rfc9000.html)
