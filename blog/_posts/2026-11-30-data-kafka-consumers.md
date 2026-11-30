---
layout: post
title: Kafka Consumer Group과 리밸런싱
date: 2026-11-30 00:00:00 +0900
topic_id: data-kafka-consumers
categories:
- Data-Engineering
tags:
- Kafka
description: Consumer group은 Kafka partition을 구성원에게 나눠 처리하는 논리 단위입니다. 일반적인 동일 group
  구독에서는 한 시점에 partition 하나를 consumer 하나가 맡고 다른 group은 독립적으로 읽을 수 있습니다.
permalink: /topics/data-kafka-consumers/
github_url: https://github.com/js05157/cs-interview/blob/master/Data-Engineering/Kafka/data-kafka-consumers.md
content_type: cs
excerpt: ''
learning_format: five-section-v1
---

{% raw %}
## 정의

Consumer group은 Kafka partition을 구성원에게 나눠 처리하는 논리 단위입니다. 일반적인 동일 group 구독에서는 한 시점에 partition 하나를 consumer 하나가 맡고 다른 group은 독립적으로 읽을 수 있습니다.

## 설명

가입·탈퇴·장애·구독 변화가 생기면 assignment가 조정됩니다. partition 수보다 consumer를 늘려도 일부가 유휴일 수 있습니다. 이동과 중단의 범위는 실제 프로토콜·assignor·정적 멤버십 설정에 따라 확인합니다.

poll로 가져온 위치와 업무 처리 완료, commit 위치를 구분합니다. commit은 보통 다음에 읽을 offset을 기록하며 레코드 삭제가 아닙니다. 효과가 끝난 뒤 commit 전에 소유권이 넘어가면 새 consumer가 다시 처리할 수 있고 auto commit도 외부 DB 효과와 원자적으로 묶이지 않습니다.

KafkaConsumer는 일반적인 스레드 안전 객체가 아닙니다. worker로 처리를 병렬화하면 같은 partition에서 실제 poll된 순서의 완료 prefix까지만 안전한 commit 후보로 삼아야 합니다. 가장 큰 완료 offset만 저장하면 앞선 미완료를 건너뛸 수 있습니다. 소유권 이전 시 오래된 worker의 결과·취소·commit 실패와 업무 멱등성도 관리합니다.

## 적용 예시

offset 공백과 처리 순서 역전이 있을 때 연속으로 완료된 입력 앞부분을 기준으로 다음 commit 후보를 계산합니다. 실제 poll·리밸런싱·commit API나 다중 스레드 동기화는 실행하지 않습니다.

```java
import java.util.*;
public class ConsumerCommitModelDemo {
  static class Progress {
    final Deque<Long> polled=new ArrayDeque<>();final Set<Long> done=new HashSet<>();long next;
    Progress(long initial,long... offsets){next=initial;for(long o:offsets)polled.addLast(o);}
    void complete(long offset){
      done.add(offset);
      while(!polled.isEmpty()&&done.remove(polled.peekFirst()))next=polled.removeFirst()+1;
    }
  }
  public static void main(String[] args){
    var p=new Progress(0,0,2,5);
    p.complete(2);assert p.next==0;
    p.complete(0);assert p.next==3;
    p.complete(5);assert p.next==6;
  }
}
```

JDK 17에서 같은 partition의 처리 순서 역전과 offset 공백을 고려한 완료 prefix의 commit 후보를 확인합니다. 실제 Kafka poll·리밸런싱·commit API·다중 스레드 동기화는 실행하지 않습니다.

## 정리

Consumer group은 partition 소유권을 나눠 병렬 처리합니다. 가져온 위치와 처리 완료, 저장한 commit은 서로 다릅니다. 병렬 완료의 최댓값만 저장하면 미완료 작업을 잃을 수 있습니다. 소유권 이전과 재처리를 정상 경로로 보고 세대·완료 순서·업무 멱등성을 함께 관리해야 합니다.

## 꼬리 질문


<details class="cs-followup">
<summary>Q1. 뒤 offset이 먼저 끝났다면 그 다음 위치를 바로 commit할까요?</summary>
<div class="cs-followup-answer">
<p>앞서 poll된 미완료 작업을 건너뛰어 유실시킬 수 있습니다. 같은 partition의 완료된 입력 prefix와 소유권을 기준으로 판단해야 합니다.</p>
</div>
</details>

<details class="cs-followup">
<summary>Q2. partition 세 개에 consumer 여섯 개면 모두 분담할까요?</summary>
<div class="cs-followup-answer">
<p>일반적인 동일 group 구독에서는 일부가 partition을 맡지 못할 수 있습니다. consumer 수만 늘리는 것이 hot key나 하위 DB 병목의 해결도 아닙니다.</p>
</div>
</details>

---

**참고 자료**

- [KafkaConsumer 4.1 API](https://kafka.apache.org/41/javadoc/org/apache/kafka/clients/consumer/KafkaConsumer.html)
- [Kafka 4.1 consumer 설정](https://kafka.apache.org/41/configuration/consumer-configs/)

{% endraw %}
