---
layout: post
title: DFS와 BFS
date: 2026-12-24 00:00:00 +0900
topic_id: algo-dfs-bfs
categories:
- Algorithm
tags:
- Graph
description: DFS는 한 경로를 깊게 따라가며 탐색하는 방법입니다. BFS는 시작점에서 간선 수가 같은 거리의 정점들을 층별로 탐색합니다.
permalink: /topics/algo-dfs-bfs/
github_url: https://github.com/js05157/cs-interview/blob/master/Algorithm/Graph/algo-dfs-bfs.md
content_type: cs
excerpt: ''
learning_format: five-section-v1
---

{% raw %}
## 정의

DFS는 한 경로를 깊게 따라가며 탐색하는 방법입니다. BFS는 시작점에서 간선 수가 같은 거리의 정점들을 층별로 탐색합니다.

## 설명

DFS는 재귀나 스택으로 돌아갈 위치를 관리하고 BFS는 FIFO 큐에 다음 정점들을 넣습니다. BFS는 발견할 때 방문과 거리를 표시해야 같은 정점이 여러 번 대기하는 일을 줄일 수 있습니다. 경로가 필요하면 이전 정점도 저장해 도달 가능 여부를 확인한 뒤 역추적합니다.

모든 간선 비용이 같을 때 BFS의 최소 간선 수가 최단 비용에 대응합니다. DFS가 처음 찾은 경로가 가장 짧지는 않으며 다른 가중치에는 적절한 최단 경로 알고리즘이 필요합니다.

인접 리스트에서는 기본 시간 O(V+E), 방문·대기 공간 O(V)를 사용합니다. 깊은 재귀 DFS는 스택 한도가 있고, 전체 그래프를 다루려면 다른 연결 성분에서도 시작합니다. 방향 사이클 검사에는 방문 여부뿐 아니라 현재 경로 상태도 필요합니다.

## 적용 예시

사이클과 길이가 다른 경로, 도달 불가 정점이 있는 그래프에서 두 탐색 결과를 확인합니다. 외부 정점 번호 검증이나 큰 재귀 깊이의 안전성까지 포함한 파서는 아닙니다.

```java
import java.util.*;
public class BfsDemo {
  static int[] bfs(List<List<Integer>> g,int start){
    int[] d=new int[g.size()];Arrays.fill(d,-1);d[start]=0;
    Deque<Integer> q=new ArrayDeque<>();q.add(start);
    while(!q.isEmpty()){int v=q.remove();for(int w:g.get(v))if(d[w]<0){d[w]=d[v]+1;q.add(w);}}
    return d;
  }
  static void dfs(List<List<Integer>> g,int v,boolean[] seen){
    if(seen[v])return;seen[v]=true;for(int w:g.get(v))dfs(g,w,seen);
  }
  public static void main(String[] args){
    var g=List.of(List.of(1,2),List.of(2),List.of(0,3),List.<Integer>of(),List.<Integer>of());
    assert Arrays.equals(bfs(g,0),new int[]{0,1,1,2,-1});
    boolean[] seen=new boolean[5];dfs(g,0,seen);
    assert seen[3]&&!seen[4];
  }
}
```

JDK 17에서 사이클·다른 길이 경로·도달 불가 정점과 DFS 방문을 검사합니다. 큰 입력의 재귀 깊이 안전성은 보장하지 않습니다.

## 정리

DFS와 BFS는 탐색할 다음 정점을 고르는 순서가 다릅니다. BFS의 최단 경로 성질에는 동일한 간선 비용이라는 조건이 있습니다. 전체 탐색과 사이클 검사는 연결 성분·현재 경로 같은 상태도 확인해야 합니다. 자료구조와 그래프 조건에 맞춰 시간·공간과 정확성을 함께 판단합니다.

## 꼬리 질문


<details class="cs-followup">
<summary>Q1. 간선 비용이 서로 달라도 BFS의 첫 경로가 최단 비용일까요?</summary>
<div class="cs-followup-answer">
<p>일반적으로 보장되지 않습니다. BFS는 최소 간선 수를 기준으로 하므로 가중치 조건에 맞는 알고리즘을 선택해야 합니다.</p>
</div>
</details>

<details class="cs-followup">
<summary>Q2. 방향 그래프에서 이미 방문한 정점으로 가는 간선은 모두 사이클일까요?</summary>
<div class="cs-followup-answer">
<p>이미 탐색이 끝난 다른 경로의 정점일 수도 있습니다. 현재 탐색 경로로 되돌아가는지 등 추가 상태를 확인해야 합니다.</p>
</div>
</details>

---

**참고 자료**

- [MIT 6.006 강의 13](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/mit6_006f11_lec13/)
- [MIT 6.006 강의 14](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/mit6_006f11_lec14/)

{% endraw %}
