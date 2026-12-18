# 힙과 우선순위 큐

## 정의

힙은 부모가 자식보다 우선한다는 부분 순서를 유지하는 구조입니다. 최소 힙은 루트에 최솟값을 두며 우선순위 큐를 구현하는 데 사용할 수 있습니다.

## 설명

배열 기반 이진 힙은 완전 이진 트리의 위치를 배열로 표현합니다. 0 기반 인덱스 i의 자식은 2i+1과 2i+2이며, 삽입은 끝에서 위로, 루트 제거는 마지막 원소를 옮긴 뒤 아래로 내려 우선순위를 복구합니다. 그림의 부모·자식 관계와 배열이 전체 정렬은 아니라는 점을 보세요.

루트 확인은 O(1), 삽입·제거는 O(log n)이지만 임의 값 검색·삭제는 보통 O(n)입니다. 전체를 아래부터 heapify하는 O(n)과 n번 삽입하는 비용도 구분합니다.

큰 값 K개를 유지하려면 크기 K의 최소 힙에서 가장 작은 후보를 교체할 수 있습니다. 동점 순서는 자동 보장되지 않고, 큐 안 객체의 우선순위 필드만 바꾸어도 재정렬되지 않습니다. 비교에서 정수 뺄셈의 오버플로에도 주의합니다.

![최소 힙의 부모 우선순위와 배열 1, 3, 2, 8, 5를 비교하며 전체 정렬과 구분한 예](https://raw.githubusercontent.com/js05157/cs-interview/master/blog/assets/diagrams/ds-heap.svg?v=26e6611fbbec)

## 적용 예시

PriorityQueue에서 poll을 반복해 우선순위 순서와 중복·빈 상태를 확인합니다. foreach나 iterator가 정렬 순서라고 가정하지 않습니다.

```java
import java.util.*;
public class HeapDemo {
  public static void main(String[] args){
    PriorityQueue<Integer> q=new PriorityQueue<>();
    for(int x:new int[]{8,1,5,1,3})q.offer(x);
    List<Integer> out=new ArrayList<>();
    while(!q.isEmpty())out.add(q.poll());
    assert out.equals(List.of(1,1,3,5,8));
    assert q.peek()==null;
  }
}
```

JDK 17에서 반복 poll의 정렬 결과·중복·빈 상태를 확인합니다. iterator의 순서가 정렬되어 있다고 검사하지 않습니다.

## 정리

힙은 전체 정렬보다 다음 최우선 원소를 찾는 데 초점을 둡니다. 부모·자식의 부분 순서를 복구해 루트 조회와 갱신을 효율적으로 처리합니다. 임의 탐색이나 순회 정렬은 다른 비용과 계약을 가집니다. 동점과 변경 가능한 우선순위를 다룰 정책도 필요합니다.

## 꼬리 질문

### Q1. PriorityQueue를 foreach하면 오름차순일까요?

그 순서는 보장되지 않습니다. 우선순위 순서가 필요하면 적절한 조건에서 poll을 반복해야 합니다.

### Q2. 큰 값 K개를 유지할 때 최소 힙을 쓸 수 있는 이유는 무엇인가요?

현재 보관한 K개 중 가장 작은 값을 빠르게 확인할 수 있기 때문입니다. 새 값이 그보다 크면 가장 작은 후보를 교체해 상위 K개를 유지합니다.

---

**참고 자료**

- [Java 17 PriorityQueue](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/PriorityQueue.html)
- [MIT 6.006 강의 4](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/mit6_006f11_lec04/)
