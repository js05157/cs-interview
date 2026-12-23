# 그래프 표현

## 정의

그래프는 정점과 간선으로 대상 사이의 관계를 표현합니다. 방향·가중치·중복 간선 등의 규칙과 자주 수행할 연산에 따라 저장 방식을 정합니다.

## 설명

인접 행렬은 V×V 칸에 간선 정보를 두어 특정 연결을 O(1)에 확인합니다. 대신 공간이 O(V²)이고 한 정점의 이웃을 찾을 때 모든 칸을 봅니다. 인접 리스트는 정점별 이웃을 저장해 공간 O(V+E)와 이웃 수에 비례한 순회를 제공합니다.

무방향 간선은 보통 양쪽 목록에 저장합니다. 가중치 0도 가능하다면 0을 무조건 간선 없음으로 쓰면 안 됩니다. 자기 간선·중복 정책과 외부 ID에서 배열 인덱스로의 매핑도 정합니다.

희소 그래프의 BFS는 인접 리스트로 O(V+E)에 처리할 수 있지만 행렬은 O(V²)가 될 수 있습니다. 한 시작점에서는 그 연결 성분만 방문하므로 전체 처리가 필요하면 미방문 정점에서도 시작해야 합니다.

## 적용 예시

무방향 간선의 양쪽 저장과 고립 정점을 확인하는 기존 Java 예제입니다. 입력 정점의 범위 검증은 호출 전에 수행한다는 전제입니다.

```java
import java.util.*;
public class GraphDemo {
  static void edge(List<List<Integer>> g,int a,int b){g.get(a).add(b);g.get(b).add(a);}
  public static void main(String[] args){
    List<List<Integer>> g=new ArrayList<>();
    for(int i=0;i<4;i++)g.add(new ArrayList<>());
    edge(g,0,1);edge(g,1,2);
    assert g.get(0).equals(List.of(1));
    assert g.get(1).equals(List.of(0,2));
    assert g.get(3).isEmpty();
    assert g.stream().mapToInt(List::size).sum()==4;
  }
}
```

무방향 양방향 저장과 고립 정점을 JDK 17에서 확인합니다. 외부 입력 정점 범위 검증은 호출 전에 수행한다는 전제입니다.

## 정리

그래프의 표현은 관계의 의미와 연산 비용을 함께 결정합니다. 행렬은 특정 연결 확인이 빠르고 리스트는 희소한 이웃 순회에 유리합니다. 방향·가중치·고립 정점 같은 조건을 빼면 같은 탐색도 의미가 달라집니다. 정점과 간선의 크기, 조회 패턴에 맞춰 선택해야 합니다.

## 꼬리 질문

### Q1. 무방향 간선을 한쪽 목록에만 넣으면 어떤 문제가 생길까요?

반대 정점에서 그 연결을 이웃으로 찾지 못할 수 있습니다. 일반적인 무방향 이웃 탐색을 위해 양쪽 표현을 맞춰야 합니다.

### Q2. 한 정점에서 BFS를 마쳤으면 전체 정점을 본 걸까요?

연결되지 않은 성분이 있으면 아닙니다. 전체 순회가 필요할 때는 아직 방문하지 않은 정점에서 다시 시작해야 합니다.

---

**참고 자료**

- [MIT 6.006 강의 13](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/mit6_006f11_lec13/)
- [MIT 6.006 강의 14](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/mit6_006f11_lec14/)
