# 트리와 이진 탐색 트리

## 정의

트리는 연결되어 있고 사이클이 없는 관계 구조입니다. 이진 탐색 트리인 BST는 왼쪽의 작은 키와 오른쪽의 큰 키라는 순서 규칙을 추가해 검색합니다.

## 설명

일반 이진 트리는 자식이 최대 둘이라는 모양의 조건만 갖습니다. BST는 비교 결과로 한쪽 부분 트리만 따라가며, 중위 순회가 정렬되는 이유도 그 순서 불변식에 있습니다. 중복 키는 무시·빈도·값 갱신 등 정책을 정해야 합니다.

탐색 비용은 높이 h에 대한 O(h)입니다. 정렬된 키를 차례로 넣어 한쪽으로 치우치면 높이가 n에 가까워져 선형 탐색이 될 수 있습니다. 이진 구조라는 이유만으로 로그 시간이 되지는 않습니다.

삭제는 자식 수에 따라 처리하며 두 자식이면 후계자·전임자를 사용하는 방법이 있습니다. 아래 코드는 삽입·순회까지만 확인합니다. 깊은 재귀는 호출 스택 한도도 고려하고, 반복문으로 바꾸어도 편향 자체의 탐색 비용은 남습니다.

## 적용 예시

작은 BST에 삽입하고 중위 순회로 정렬 순서를 확인합니다. 빈 트리와 중복 무시를 검사하며 운영에서는 검증된 균형 구조를 우선 검토합니다.

```java
import java.util.*;
public class BstDemo {
  static class Node { int key; Node left,right; Node(int k){key=k;} }
  static Node add(Node n,int k){
    if(n==null)return new Node(k);
    if(k<n.key)n.left=add(n.left,k); else if(k>n.key)n.right=add(n.right,k);
    return n;
  }
  static void inorder(Node n,List<Integer> out){
    if(n==null)return;
    inorder(n.left,out); out.add(n.key); inorder(n.right,out);
  }
  public static void main(String[] args){
    Node root=null; for(int k:new int[]{3,1,4,2,3}) root=add(root,k);
    List<Integer> out=new ArrayList<>(); inorder(root,out);
    assert out.equals(List.of(1,2,3,4));
    out.clear(); inorder(null,out); assert out.isEmpty();
  }
}
```

빈 트리·중복 무시·중위 순서를 JDK 17에서 확인합니다. 삭제와 균형 복구는 구현하지 않았고 깊은 편향 트리의 재귀는 스택 한도를 넘을 수 있습니다.

## 정리

트리의 모양과 탐색 순서 규칙은 서로 다른 조건입니다. BST는 비교로 경로를 줄이지만 비용은 높이에 달려 있습니다. 편향되면 선형 탐색이 되어 로그 시간을 기대할 수 없습니다. 계층 표현과 정렬 검색 요구에 맞는 구조를 구분해야 합니다.

## 꼬리 질문

### Q1. 일반 이진 트리를 중위 순회하면 항상 정렬될까요?

아닙니다. 왼쪽과 오른쪽의 키 순서 불변식을 지키는 BST여야 그 결과를 기대할 수 있습니다.

### Q2. 재귀를 반복문으로 바꾸면 편향된 BST도 로그 탐색이 될까요?

호출 스택 초과 위험은 줄일 수 있습니다. 하지만 트리 높이는 그대로여서 탐색의 선형 비용은 남습니다.

---

**참고 자료**

- [MIT 6.006 강의 5](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/mit6_006f11_lec05/)
- [Java 17 TreeMap](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/TreeMap.html)
