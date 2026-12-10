---
layout: post
title: equals와 hashCode 계약
date: 2026-12-11 00:00:00 +0900
topic_id: java-equals-hashcode
categories:
- Java
tags:
- Language
description: equals는 객체의 논리적 동등성을 정의하고 hashCode는 해시 구조가 후보를 좁히는 값입니다. equals가 같은 객체는
  같은 해시를 내야 하지만 같은 해시라고 동등한 것은 아닙니다.
permalink: /topics/java-equals-hashcode/
github_url: https://github.com/js05157/cs-interview/blob/master/Java/Language/java-equals-hashcode.md
content_type: cs
excerpt: ''
learning_format: five-section-v1
---

{% raw %}
## 정의

equals는 객체의 논리적 동등성을 정의하고 hashCode는 해시 구조가 후보를 좁히는 값입니다. equals가 같은 객체는 같은 해시를 내야 하지만 같은 해시라고 동등한 것은 아닙니다.

## 설명

HashMap과 HashSet은 해시로 후보를 찾고 equals로 구분합니다. equals만 바꾸거나 저장 중 비교 필드를 바꾸면 예상한 조회·중복 제거가 깨질 수 있습니다. 충돌 자체와 동등성 계약 위반은 다른 문제입니다.

equals는 반사성·대칭성·추이성·일관성과 null 비교 규칙을 지켜야 합니다. 상속으로 상태를 더할 때 이 계약이 깨지기 쉬워 값 객체에는 불변 구성과 조합을 검토합니다. 참조가 같은지 보는 ==와 값 동등성도 구분합니다.

배열의 기본 equals는 내용 비교가 아니고 record의 배열 컴포넌트도 자동 깊은 비교가 아닙니다. JPA 엔티티는 ID 할당과 프록시 등 수명 주기를 따로 고려하며 hashCode를 실행 간 영구 ID처럼 사용하지 않습니다.

## 적용 예시

테넌트와 ID를 묶은 값 키의 동등성·참조 동일성·집합 중복과 배열 비교를 확인합니다. record가 참조형 원소까지 깊게 불변으로 만드는 예제는 아닙니다.

```java
import java.util.*;
public class EqualityDemo {
  record CustomerKey(long tenant,long id){}
  public static void main(String[] args){
    var a=new CustomerKey(1,7);var b=new CustomerKey(1,7);var c=new CustomerKey(2,7);
    assert a!=b && a.equals(b) && b.equals(a);
    assert a.hashCode()==b.hashCode() && !a.equals(c) && !a.equals(null);
    Set<CustomerKey> keys=new HashSet<>(List.of(a,b,c));assert keys.size()==2;
    assert !new int[]{1}.equals(new int[]{1});
    assert Arrays.equals(new int[]{1},new int[]{1});
  }
}
```

JDK 17에서 값 동등성과 참조 동일성, HashSet 중복 제거, 배열 비교를 확인합니다. record의 참조형 컴포넌트까지 자동으로 깊은 불변성이 생기는 것은 아닙니다.

## 정리

equals와 hashCode는 해시 구조가 같은 키를 찾도록 함께 지켜야 하는 계약입니다. 같은 해시는 같은 키의 충분조건이 아닙니다. 저장 중 비교 기준이 바뀌면 올바른 위치에서 다시 찾기 어려울 수 있습니다. 값·배열·엔티티의 수명에 맞는 동등성 의미를 명시해야 합니다.

## 꼬리 질문


<details class="cs-followup">
<summary>Q1. 해시 충돌이 있으면 서로 다른 키의 값이 반드시 사라질까요?</summary>
<div class="cs-followup-answer">
<p>올바른 동등성 비교로 서로 다른 키를 구분할 수 있습니다. 충돌에 따른 성능 비용과 계약 오류에 따른 잘못된 동작은 구별해야 합니다.</p>
</div>
</details>

<details class="cs-followup">
<summary>Q2. record에 배열을 넣으면 내용이 같은 배열 두 개도 자동으로 같아질까요?</summary>
<div class="cs-followup-answer">
<p>기본 배열 컴포넌트 비교는 참조 비교 계약을 사용합니다. 내용 동등성이 필요하면 적합한 값 타입이나 명시적 비교를 설계해야 합니다.</p>
</div>
</details>

---

**참고 자료**

- [Object 동등성 계약](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/Object.html)
- [Java 17 HashMap](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/HashMap.html)

{% endraw %}
