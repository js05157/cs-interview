---
layout: post
title: 컬렉션과 제네릭
date: 2026-12-21 00:00:00 +0900
topic_id: java-collections
categories:
- Java
tags:
- Collections
description: 컬렉션은 순서·중복·키와 값 대응 같은 원소 관리 계약을 표현합니다. 제네릭은 컴파일 단계에서 허용할 타입을 제한해 잘못된
  사용을 줄입니다.
permalink: /topics/java-collections/
github_url: https://github.com/js05157/cs-interview/blob/master/Java/Collections/java-collections.md
content_type: cs
excerpt: ''
learning_format: five-section-v1
---

{% raw %}
## 정의

컬렉션은 순서·중복·키와 값 대응 같은 원소 관리 계약을 표현합니다. 제네릭은 컴파일 단계에서 허용할 타입을 제한해 잘못된 사용을 줄입니다.

## 설명

`List<Integer>`를 `List<Number>`로 취급하면 실수 값을 넣어 원래 목록을 깨뜨릴 수 있습니다. 값을 읽어 생산하는 쪽에는 ? extends T, 값을 받아 소비하는 쪽에는 ? super T를 검토합니다. extends의 정확한 하위 타입은 모르므로 일반 T 추가가 안전하지 않습니다.

수정 불가 뷰는 원본 변경을 볼 수 있고 List.copyOf는 목록 구조의 스냅샷을 만듭니다. 둘 다 가변 원소의 상태까지 자동으로 깊게 복사하지는 않습니다. Arrays.asList의 배열 연결·고정 크기도 다른 계약입니다.

타입 소거가 컴파일 검사를 없애는 것은 아닙니다. 배열의 공변성과 런타임 검사와도 구분하며, raw type이나 unchecked cast로 제약을 우회하지 않습니다. 반환 목록의 수정 가능성·null·원소 공유를 함께 명시합니다.

## 적용 예시

wildcard의 읽기·쓰기 타입과 수정 불가 뷰·구조 복사의 관측 차이를 실행합니다. 반환한 컬렉션을 호출자가 어느 범위까지 바꿀 수 있는지 설명하는 예제입니다.

```java
import java.util.*;
public class GenericsDemo {
  static double move(List<? extends Number> source,List<? super Number> target){
    double sum=0;for(Number n:source){sum+=n.doubleValue();target.add(n);}return sum;
  }
  public static void main(String[] args){
    List<Object> target=new ArrayList<>();
    assert move(List.of(1,2,3),target)==6&&target.size()==3;
    var original=new ArrayList<>(List.of("a"));
    var view=Collections.unmodifiableList(original);var copy=List.copyOf(original);
    original.add("b");assert view.size()==2&&copy.size()==1;
  }
}
```

JDK 17에서 wildcard 생산자·소비자의 타입과 수정 불가 뷰·구조 복사의 차이를 확인합니다. raw type과 unchecked cast는 사용하지 않습니다.

## 정리

컬렉션 인터페이스와 제네릭은 저장과 사용의 계약을 정합니다. 상속 관계가 있다고 모든 제네릭 목록도 같은 관계가 되는 것은 아닙니다. 수정 불가 뷰·구조 복사·원소 불변성은 서로 다른 보장입니다. 실제로 공유하는 참조와 호출자의 변경 권한을 확인해야 안전하게 반환할 수 있습니다.

## 꼬리 질문


<details class="cs-followup">
<summary>Q1. List.copyOf를 반환하면 그 안의 가변 객체도 바꿀 수 없을까요?</summary>
<div class="cs-followup-answer">
<p>목록 구조를 바꿀 수 없는 것과 원소 상태는 다릅니다. 가변 원소를 공유한다면 더 깊은 복사나 불변 값 변환이 필요할 수 있습니다.</p>
</div>
</details>

<details class="cs-followup">
<summary>Q2. ? extends Number 목록에 Integer를 안전하게 넣을 수 있을까요?</summary>
<div class="cs-followup-answer">
<p>실제 목록이 Double 같은 다른 하위 타입일 수 있습니다. 정확한 원소 타입을 모르므로 일반 Integer 추가를 허용할 수 없습니다.</p>
</div>
</details>

---

**참고 자료**

- [Oracle 제네릭 wildcard](https://docs.oracle.com/javase/tutorial/java/generics/wildcards.html)
- [Java 17 List](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/List.html)

{% endraw %}
