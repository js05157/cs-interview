---
layout: post
title: 최단 경로와 다익스트라
date: 2026-12-31 00:00:00 +0900
topic_id: algo-shortest-path
categories:
- Algorithm
tags:
- Graph
description: 다익스트라는 음수가 아닌 간선 비용에서 시작점부터의 최단 거리를 구하는 알고리즘입니다. 현재 알려진 거리 중 가장 작은 후보부터
  꺼내 주변 거리를 개선합니다.
permalink: /topics/algo-shortest-path/
github_url: https://github.com/js05157/cs-interview/blob/master/Algorithm/Graph/algo-shortest-path.md
content_type: cs
excerpt: ''
learning_format: five-section-v1
---

{% raw %}
## 정의

다익스트라는 음수가 아닌 간선 비용에서 시작점부터의 최단 거리를 구하는 알고리즘입니다. 현재 알려진 거리 중 가장 작은 후보부터 꺼내 주변 거리를 개선합니다.

## 설명

시작 거리는 0, 나머지는 무한대로 두고 우선순위 큐에서 최소 후보를 꺼냅니다. 해당 거리가 최신 값이면 이웃으로 가는 비용을 더해 더 작은 거리를 기록하고 새 후보를 넣습니다. 그림에서 늦게 발견한 경로가 기존 후보보다 짧아지는 부분을 보세요.

거리 개선마다 넣는 구현에서는 오래된 후보가 큐에 남으므로 최신 거리와 다르면 건너뜁니다. 목적지를 처음 큐에 넣었을 때가 아니라 최신 최소 후보로 꺼내는 시점을 구분해야 합니다.

비음수 조건이 최소 거리 확정의 근거이며 0 비용은 가능하지만 음수에서는 보장이 깨집니다. 합의 오버플로와 도달 불가도 처리합니다. 후보 중복 삽입은 보통 O((V+E) log(V+E)) 정도의 상한과 O(V+E) 보조 공간으로 설명하며, 단순 그래프에서는 log V로도 흔히 표현합니다.

![A에서 B를 비용 10으로 먼저 발견해도 C를 경유하는 1 더하기 2의 경로가 더 짧을 수 있다는 예](https://raw.githubusercontent.com/js05157/cs-interview/master/blog/assets/diagrams/algo-shortest-path.svg?v=436d53377920)

## 적용 예시

늦은 거리 개선·오래된 큐 항목·도달 불가와 음수 입력 거절을 기존 코드로 확인합니다. addExact로 거리 합이 표현 범위를 넘으면 잘못된 값 대신 오류로 다룹니다.

```java
import java.util.*;
public class DijkstraDemo {
  record Edge(int to,int weight){}
  record State(int v,long distance){}
  static long[] solve(List<List<Edge>> g,int start){
    for(var edges:g)for(var e:edges)if(e.weight<0)throw new IllegalArgumentException();
    long[] d=new long[g.size()];Arrays.fill(d,Long.MAX_VALUE);d[start]=0;
    var q=new PriorityQueue<State>(Comparator.comparingLong(State::distance));q.add(new State(start,0));
    while(!q.isEmpty()){
      var s=q.remove();if(s.distance!=d[s.v])continue;
      for(var e:g.get(s.v)){
        long nd=Math.addExact(s.distance,e.weight);
        if(nd<d[e.to]){d[e.to]=nd;q.add(new State(e.to,nd));}
      }
    }return d;
  }
  public static void main(String[] args){
    var g=List.of(List.of(new Edge(1,10),new Edge(2,1)),List.<Edge>of(),List.of(new Edge(1,2)),List.<Edge>of());
    assert Arrays.equals(solve(g,0),new long[]{0,3,1,Long.MAX_VALUE});
    try{solve(List.of(List.of(new Edge(0,-1))),0);throw new AssertionError();}catch(IllegalArgumentException expected){}
  }
}
```

JDK 17에서 늦게 발견한 더 짧은 경로·오래된 큐 항목·도달 불가·음수 입력 거절을 확인합니다. 거리 합 오버플로는 addExact로 조용한 오류 대신 예외 처리합니다.

## 정리

다익스트라는 비음수 비용에서 가장 가까운 최신 후보를 확정하며 거리를 개선합니다. 큐에 처음 들어갔다는 사실과 최단 거리 확정은 같지 않습니다. 오래된 후보와 도달 불가·거리 범위를 처리해야 합니다. 음수나 시간에 따라 달라지는 비용에는 모델과 알고리즘을 다시 검토해야 합니다.

## 꼬리 질문


<details class="cs-followup">
<summary>Q1. 목적지를 큐에 처음 넣었으면 바로 종료해도 될까요?</summary>
<div class="cs-followup-answer">
<p>이후 더 짧은 경로가 발견될 수 있습니다. 최신 최소 거리 후보로 꺼내는 확정 시점을 구분해야 합니다.</p>
</div>
</details>

<details class="cs-followup">
<summary>Q2. 음수 간선이 있는 작은 예제가 맞았으면 사용해도 될까요?</summary>
<div class="cs-followup-answer">
<p>우연히 맞아도 일반적인 확정 근거는 깨집니다. 비음수 전제를 만족시키거나 음수 조건을 다루는 알고리즘을 선택해야 합니다.</p>
</div>
</details>

---

**참고 자료**

- [MIT 6.006 강의 16](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/mit6_006f11_lec16/)
- [Java 17 PriorityQueue](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/PriorityQueue.html)

{% endraw %}
