---
layout: post
title: 균형 이진 탐색 트리
date: 2026-12-13 00:00:00 +0900
topic_id: ds-balanced-tree
categories:
- Data-Structure
tags:
- Tree
description: 균형 탐색 트리는 삽입·삭제 뒤에도 높이가 로그 규모로 유지되도록 구조를 조정합니다. AVL과 레드블랙 트리는 서로 다른 균형
  조건을 사용하며 Java TreeMap은 레드블랙 트리 기반입니다.
permalink: /topics/ds-balanced-tree/
github_url: https://github.com/js05157/cs-interview/blob/master/Data-Structure/Tree/ds-balanced-tree.md
content_type: cs
excerpt: ''
learning_format: five-section-v1
---

{% raw %}
## 정의

균형 탐색 트리는 삽입·삭제 뒤에도 높이가 로그 규모로 유지되도록 구조를 조정합니다. AVL과 레드블랙 트리는 서로 다른 균형 조건을 사용하며 Java TreeMap은 레드블랙 트리 기반입니다.

## 설명

정렬된 입력에서도 한쪽으로 길어지지 않도록 회전과 상태 갱신을 수행합니다. 그림의 30·20·10을 오른쪽으로 회전한 뒤에도 중위 순서 10·20·30이 유지되는 점을 보세요. 가운데 부분 트리의 키 범위도 올바르게 옮겨야 합니다.

균형은 모든 층을 완벽하게 채운다는 뜻이 아니라 해당 높이 제한 조건을 지킨다는 뜻입니다. 삭제 후에도 그 조건을 복구해야 합니다. 일반적인 키 조회·추가·삭제는 O(log n)이며 범위 k개는 보통 O(log n+k)에 처리합니다.

TreeMap은 비교 결과가 0인 키를 같은 키로 다룹니다. equals만 보고 다른 객체라고 생각하면 값 교체를 놓칠 수 있고, 공유 수정에는 별도 동시성 정책이 필요합니다. AVL과 레드블랙 중 어느 쪽이 항상 빠르다고 단정하지 않습니다.

![30, 20, 10의 편향된 탐색 트리를 오른쪽 회전하여 20을 루트로 만들고 중위 순서 10, 20, 30을 보존하는 예](https://raw.githubusercontent.com/js05157/cs-interview/master/blog/assets/diagrams/ds-balanced-tree.svg?v=e0a33192fae5)

## 적용 예시

TreeMap에 정렬된 값을 넣고 삭제·경계 포함 여부·범위 조회 결과를 확인합니다. 표준 구현의 동작을 검사하며 직접 회전 구현이나 성능 비교는 아닙니다.

```java
import java.util.*;
public class BalancedTreeDemo {
  public static void main(String[] args){
    NavigableMap<Integer,String> m=new TreeMap<>();
    for(int i=0;i<1000;i++)m.put(i,"v"+i);
    assert m.floorKey(15)==15 && m.lowerKey(15)==14;
    assert m.subMap(10,true,13,false).keySet().equals(Set.of(10,11,12));
    m.remove(11); assert !m.containsKey(11);
    assert m.ceilingKey(-1)==0 && m.higherKey(999)==null;
  }
}
```

JDK 17에서 정렬 입력·삭제·경계 포함/제외 범위 결과를 확인합니다. 표준 구현을 사용하며 회전 알고리즘을 직접 검증하거나 성능을 측정하지는 않습니다.

## 정리

균형 탐색 트리는 순서 규칙과 높이 제한을 함께 유지합니다. 회전은 키의 순서를 바꾸지 않고 연결을 조정합니다. 이를 통해 정렬과 이웃·범위 조회에 필요한 연산을 효율적으로 제공합니다. 비교자의 키 동등성 계약과 변경 비용도 함께 확인해야 합니다.

## 꼬리 질문


<details class="cs-followup">
<summary>Q1. 회전하면 키의 정렬 순서도 바뀌어야 할까요?</summary>
<div class="cs-followup-answer">
<p>그렇지 않습니다. 중위 순서와 부분 트리의 키 범위를 유지한 채 부모·자식 연결을 조정해야 합니다.</p>
</div>
</details>

<details class="cs-followup">
<summary>Q2. 서로 다른 객체를 넣었는데 TreeMap의 이전 값이 바뀌면 무엇을 볼까요?</summary>
<div class="cs-followup-answer">
<p>Comparator나 compareTo가 0을 반환하는지 확인합니다. TreeMap의 키 동등성은 그 비교 기준을 사용하므로 equals만 확인해서는 부족합니다.</p>
</div>
</details>

---

**참고 자료**

- [Java 17 TreeMap](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/TreeMap.html)
- [MIT 6.006 강의 6](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/mit6_006f11_lec06/)

{% endraw %}
