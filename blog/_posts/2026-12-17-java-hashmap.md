---
layout: post
title: HashMap 내부 구조
date: 2026-12-17 00:00:00 +0900
topic_id: java-hashmap
categories:
- Java
tags:
- Collections
description: HashMap은 키의 해시로 탐색 범위를 좁히고 키의 동등성으로 값을 구분하는 Java Map 구현입니다. 같은 버킷에 여러
  키가 들어와도 서로 다른 키의 값을 함께 저장할 수 있습니다.
permalink: /topics/java-hashmap/
github_url: https://github.com/js05157/cs-interview/blob/master/Java/Collections/java-hashmap.md
content_type: cs
excerpt: ''
learning_format: five-section-v1
---

{% raw %}
## 정의

HashMap은 키의 해시로 탐색 범위를 좁히고 키의 동등성으로 값을 구분하는 Java Map 구현입니다. 같은 버킷에 여러 키가 들어와도 서로 다른 키의 값을 함께 저장할 수 있습니다.

## 설명

OpenJDK 17의 일반적인 조회는 ① 키의 hashCode를 얻고 상위 비트를 섞어 해시를 만든 뒤 ② 배열 용량에 맞는 버킷을 선택하고 ③ 저장 해시와 키의 동일성 또는 equals로 항목을 찾습니다. 해시가 같다는 사실만으로 같은 키는 아닙니다. equals로 같은 키라면 hashCode도 같아야 합니다.

![키 1·3·5가 같은 해시와 버킷을 사용하며 get(3)이 후보를 비교하고 put(3)이 값만 바꾸는 흐름](https://raw.githubusercontent.com/js05157/cs-interview/master/blog/assets/diagrams/java-hashmap.svg?v=d10101d62ce1)

그림의 세 키는 해시가 1이라 같은 버킷에 있습니다. get(3)은 후보 중 동등한 키를 찾아 반환하고, put(3, 300)은 새 항목을 늘리지 않고 기존 값만 바꿉니다. 짧은 체인 탐색의 개념도이며 모든 버킷이 항상 연결 리스트라는 뜻은 아닙니다.

OpenJDK 17은 부하 임계값을 넘으면 배열을 확장해 항목을 재배치하고, 충돌이 많으면 용량 등 조건에 따라 트리 구조를 사용할 수 있습니다. 구현 세부를 모든 Map의 계약으로 일반화하지 않습니다. 키의 equals/hashCode 관련 값을 저장 후 바꾸면 조회가 실패할 수 있고 순회 순서·동시 수정 안전성도 보장되지 않습니다.

## 적용 예시

다른 id인데 해시가 같은 세 키를 저장합니다. HashMapDemo.java에서 `javac HashMapDemo.java`, `java -ea HashMapDemo`로 실행하면 `value=300, size=3`이 나옵니다.

```java
import java.util.*;
public class HashMapDemo {
  record Key(int id) { @Override public int hashCode() { return id % 2; } }
  public static void main(String[] args) {
    Map<Key, Integer> map = new HashMap<>(16);
    map.put(new Key(1), 10);
    map.put(new Key(3), 30);
    map.put(new Key(5), 50);
    assert map.get(new Key(3)) == 30;
    Integer previous = map.put(new Key(3), 300);
    assert previous == 30 && map.size() == 3;
    assert map.get(new Key(1)) == 10 && map.get(new Key(5)) == 50;
    System.out.println("value=" + map.get(new Key(3)) + ", size=" + map.size());
  }
}
```

record의 equals는 id를 비교하므로 Key(1)과 Key(3)은 해시가 같아도 다른 키입니다. 새 Key(3)은 저장 키와 동등해 조회·교체가 가능합니다. 이 코드는 API 결과를 확인하며 내부 버킷을 반사로 읽거나 리사이징·트리화 임계값을 검증하지 않습니다. null 값도 허용하므로 get의 null만으로 키 부재를 판단하지는 않습니다.

## 정리

HashMap은 해시로 버킷을 찾고 동등한 키를 비교해 값을 결정합니다. 충돌은 같은 키라는 뜻이 아니며 같은 키의 put은 값을 교체합니다. 확장과 충돌 처리 방식은 구현·버전에 따른 조건이 있습니다. 안정된 키 계약과 필요한 순서·동시성 요구를 먼저 확인해야 합니다.

## 꼬리 질문


<details class="cs-followup">
<summary>Q1. 해시가 같은 Key(1)과 Key(3)이 왜 둘 다 저장될까요?</summary>
<div class="cs-followup-answer">
<p>버킷은 후보를 좁히는 위치일 뿐 키의 동등성을 결정하지 않습니다. equals가 다르면 별도 항목으로 저장할 수 있습니다.</p>
</div>
</details>

<details class="cs-followup">
<summary>Q2. 새 Key(3)을 put했는데 size가 그대로인 이유는 무엇일까요?</summary>
<div class="cs-followup-answer">
<p>이미 저장된 키와 동등하므로 그 항목의 값을 교체합니다. 객체 참조가 서로 달라도 equals/hashCode 계약이 맞으면 같은 키로 찾을 수 있습니다.</p>
</div>
</details>

<details class="cs-followup">
<summary>Q3. 저장 뒤 키의 비교 필드를 바꾸면 어떤 문제가 생길까요?</summary>
<div class="cs-followup-answer">
<p>다른 해시나 동등성 결과로 탐색해 기존 항목을 찾지 못할 수 있습니다. 키의 비교 기준을 불변으로 유지하는 편이 안전합니다.</p>
</div>
</details>

---

**참고 자료**

- [Java 17 HashMap](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/HashMap.html)

- [OpenJDK 17 HashMap 구현](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)

{% endraw %}
