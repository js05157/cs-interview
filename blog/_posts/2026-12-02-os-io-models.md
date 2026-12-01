---
layout: post
title: 블로킹과 논블로킹 I/O
date: 2026-12-02 00:00:00 +0900
topic_id: os-io-models
categories:
- Operating-System
tags:
- IO
description: 블로킹 I/O는 당장 진행할 수 없는 입출력을 기다리며 호출한 실행 흐름이 대기할 수 있는 방식입니다. 논블로킹 I/O는 지금
  처리 가능한 만큼 진행하거나 당장은 처리할 수 없다고 반환하는 방식입니다.
permalink: /topics/os-io-models/
github_url: https://github.com/js05157/cs-interview/blob/master/Operating-System/IO/os-io-models.md
content_type: cs
excerpt: ''
learning_format: five-section-v1
---

{% raw %}
## 정의

블로킹 I/O는 당장 진행할 수 없는 입출력을 기다리며 호출한 실행 흐름이 대기할 수 있는 방식입니다. 논블로킹 I/O는 지금 처리 가능한 만큼 진행하거나 당장은 처리할 수 없다고 반환하는 방식입니다.

## 설명

여러 연결을 처리할 때 연결마다 오래 기다리면 실행 자원이 많이 필요할 수 있습니다. 논블로킹 이벤트 루프는 준비된 연결부터 처리하고 아직 준비되지 않은 연결은 나중에 다시 확인합니다. 준비 이벤트를 기다리는 수단을 써야 빈 읽기를 무한 반복하며 CPU를 낭비하지 않습니다.

준비 통지는 완료 통지와 다릅니다. 읽기 결과가 일부 데이터인지, 지금 데이터가 없는지, 연결이 끝났는지를 실제 반환값으로 구분해야 합니다. TCP는 바이트 흐름이므로 한 번 읽은 데이터가 메시지 하나 전체라고 가정할 수도 없습니다.

논블로킹과 비동기는 다른 축의 계약입니다. 이벤트 루프에서 느린 파일 작업이나 긴 계산을 수행하면 다른 연결까지 막힐 수 있어, 실행 자원과 대기열의 한도도 함께 설계합니다.

## 적용 예시

논블로킹 파이프를 읽어 데이터가 없을 때와 데이터가 도착했을 때를 비교합니다. 아래 코드는 단일 바이트 모델이며 임의 길이의 네트워크 메시지를 한 번에 받는 구현은 아닙니다.

```java
import java.nio.ByteBuffer;
import java.nio.channels.Pipe;

public class NonBlockingDemo {
    public static void main(String[] args) throws Exception {
        Pipe pipe = Pipe.open();
        try (var source = pipe.source(); var sink = pipe.sink()) {
            source.configureBlocking(false);
            ByteBuffer buffer = ByteBuffer.allocate(8);
            if (source.read(buffer) != 0) throw new AssertionError("expected no data");
            sink.write(ByteBuffer.wrap(new byte[]{42}));
            // 쓰기는 별도로 종료 통지를 하지 않으므로 EOF와 데이터 없음은 다릅니다.
            int size = source.read(buffer);
            if (size != 1 || buffer.get(0) != 42) throw new AssertionError(size);
        }
    }
}
```

비어 있는 논블로킹 채널에서 0을 반환하는 동작을 확인합니다. 이 단일 바이트 파이프 예제를 임의 네트워크의 한 번 읽기로 전체 메시지를 받을 수 있다는 뜻으로 확장하면 안 됩니다.

## 정리

블로킹과 논블로킹은 당장 입출력을 진행할 수 없을 때 호출이 어떻게 동작하는지를 구분합니다. 논블로킹은 여러 대기 연결을 관리하기 좋지만 부분 처리와 상태 전이를 직접 다뤄야 합니다. 준비됐다는 알림과 작업 완료는 같은 뜻이 아닙니다. 전체 요청 경로에 남아 있는 대기와 자원 한도를 함께 봐야 효과를 얻을 수 있습니다.

## 꼬리 질문


<details class="cs-followup">
<summary>Q1. 읽기 준비 알림이 오면 요청한 바이트를 전부 읽었다는 뜻일까요?</summary>
<div class="cs-followup-answer">
<p>아닙니다. 실제 읽기 호출에서 일부 길이·데이터 없음·종료·오류를 다시 확인해야 합니다.</p>
</div>
</details>

<details class="cs-followup">
<summary>Q2. 논블로킹 이벤트 루프에서 긴 계산을 해도 괜찮을까요?</summary>
<div class="cs-followup-answer">
<p>그 루프가 계산하는 동안 다른 연결의 처리가 밀릴 수 있습니다. 별도 실행 자원으로 옮기더라도 큐와 동시성 한도를 함께 관리해야 합니다.</p>
</div>
</details>

---

**참고 자료**

- [Linux man-pages: poll(2)](https://man7.org/linux/man-pages/man2/poll.2.html)
- [Linux man-pages: epoll(7)](https://man7.org/linux/man-pages/man7/epoll.7.html)

{% endraw %}
