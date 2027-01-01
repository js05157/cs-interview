---
layout: post
title: 멱등성과 중복 요청 처리
date: 2027-01-01 00:00:00 +0900
topic_id: arch-idempotency
categories:
- Software-Architecture
tags:
- API
description: 멱등성은 같은 작업을 반복해도 의도한 최종 효과가 한 번 수행한 것과 같은 성질입니다. 응답 유실 때문에 성공 여부를 모를
  때도 안전하게 재시도할 수 있도록 업무 키와 결과의 계약을 정합니다.
permalink: /topics/arch-idempotency/
github_url: https://github.com/js05157/cs-interview/blob/master/Software-Architecture/API/arch-idempotency.md
content_type: cs
excerpt: ''
learning_format: five-section-v1
---

{% raw %}
## 정의

멱등성은 같은 작업을 반복해도 의도한 최종 효과가 한 번 수행한 것과 같은 성질입니다. 응답 유실 때문에 성공 여부를 모를 때도 안전하게 재시도할 수 있도록 업무 키와 결과의 계약을 정합니다.

## 설명

클라이언트가 작업마다 멱등 키를 보내면 서버는 사용자·작업 범위와 요청 fingerprint를 함께 저장합니다. 최초 수행권을 원자적으로 확보하고 같은 키·같은 요청에는 기존 상태나 결과를 반환합니다. 같은 키로 다른 주문 본문을 보내면 이전 결과를 재사용하지 말고 충돌로 처리합니다.

업무 변경과 결과 기록 사이에 장애가 나면 키만 있어도 중복 효과가 생길 수 있습니다. 같은 DB의 변경은 유일 제약과 한 트랜잭션으로 묶고 외부 결제에는 제공자의 멱등 계약과 결과 조회를 연결합니다. 분산 락 하나가 영속적인 중복 방지를 완성하지는 않습니다.

처리 중·완료·실패·결과 불확실 상태와 키 보존 기간을 정합니다. 응답을 못 받았다고 새 키로 보내면 이미 성공한 일을 다시 수행할 수 있습니다. 보존 기간보다 늦은 재시도를 어떻게 다룰지도 API 계약에 포함합니다.

## 적용 예시

테넌트 범위의 키와 요청 일치 여부를 확인하는 단일 프로세스 모델입니다. 중복 요청은 이전 결과를 재사용하고 같은 키의 본문 불일치는 거절하지만 프로세스 장애 후의 영속성은 구현하지 않습니다.

```java
import java.util.*;
public class IdempotencyDemo {
  record Key(String tenant,String operation,String key){}
  record Result(String request,String response){}
  static final Map<Key,Result> stored=new HashMap<>();
  static synchronized String execute(Key key,String request){
    var old=stored.get(key);
    if(old!=null){if(!old.request.equals(request))throw new IllegalArgumentException("key reused");return old.response;}
    String response="order-"+(stored.size()+1);stored.put(key,new Result(request,response));return response;
  }
  public static void main(String[] args){
    var k=new Key("t1","create-order","k1");String first=execute(k,"item:1");
    assert execute(k,"item:1").equals(first)&&stored.size()==1;
    try{execute(k,"item:2");throw new AssertionError();}catch(IllegalArgumentException expected){}
    assert !execute(new Key("t2","create-order","k1"),"item:1").equals(first);
  }
}
```

JDK 17에서 단일 프로세스의 중복·요청 불일치·테넌트 범위를 검사합니다. 메모리 Map과 synchronized 모델이므로 프로세스 장애·DB 원자성·실제 결제의 정확히 한 번을 보장하지 않습니다.

## 정리

멱등 처리는 반복 요청을 같은 업무로 식별하고 이전 결과와 연결하는 프로토콜입니다. 키의 범위와 본문 일치, 최초 수행권을 함께 보호해야 합니다. 업무 효과와 결과 저장의 장애 창, 보존 기간도 설계 대상입니다. 원격 결과가 불확실하면 새 키보다 기존 키의 상태 조회로 복구해야 합니다.

## 꼬리 질문


<details class="cs-followup">
<summary>Q1. 결제 응답이 없으면 새 멱등 키로 보내는 것이 안전할까요?</summary>
<div class="cs-followup-answer">
<p>기존 결제가 완료됐지만 응답만 사라졌을 수 있습니다. 같은 키의 결과 조회와 제공자의 복구 계약을 먼저 따라야 합니다.</p>
</div>
</details>

<details class="cs-followup">
<summary>Q2. 같은 키면 요청 본문이 달라도 이전 성공을 반환할까요?</summary>
<div class="cs-followup-answer">
<p>서로 다른 업무를 같은 결과로 처리할 위험이 있습니다. 요청 fingerprint를 비교하고 다른 요청은 충돌로 거절해야 합니다.</p>
</div>
</details>

---

**참고 자료**

- [RFC 9110 HTTP 의미](https://www.rfc-editor.org/rfc/rfc9110.html)
- [AWS 재시도와 부작용](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/)

{% endraw %}
