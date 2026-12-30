# 트라이와 접두사 탐색

## 정의

트라이는 문자열의 공통 접두사를 경로로 공유하는 자료구조입니다. 경로가 있다는 사실과 완전한 단어가 저장됐다는 사실은 단어 끝 표시로 구분합니다.

## 설명

문자를 따라 자식 노드로 이동하고 필요한 노드를 만듭니다. 정확 일치는 끝 표시까지 확인하며, 접두사 검색은 해당 노드에 도달한 뒤 아래의 단어들을 열거합니다. 삭제는 다른 키가 공유하는 경로를 잘못 지우지 않도록 확인해야 합니다.

자식 조회가 상수 시간이라는 조건에서 길이 L의 키 경로 이동은 O(L)입니다. 자동완성 결과를 전부 만드는 비용에는 하위 탐색과 출력량이 추가됩니다. 큰 문자 배열은 공간 낭비가 커 Map이나 압축 구조도 비교합니다.

HashMap 자식 순회가 사전순을 보장하지는 않습니다. UTF-16 char와 코드 포인트의 차이, 빈 키 허용, 대소문자·정규화·결과 수와 순위를 실제 서비스의 계약으로 정해야 합니다.

## 적용 예시

접두사 존재와 정확 일치, 없는 키와 빈 문자열을 구분하는 Java 예제입니다. UTF-16 코드 유닛 기반이며 삭제·자동완성 순위나 다중 스레드 처리는 구현하지 않습니다.

```java
import java.util.*;
public class TrieDemo {
  static class Node { Map<Character,Node> next=new HashMap<>();boolean end; }
  static final Node root=new Node();
  static void add(String s){Node n=root;for(char c:s.toCharArray())n=n.next.computeIfAbsent(c,k->new Node());n.end=true;}
  static Node walk(String s){Node n=root;for(char c:s.toCharArray()){n=n.next.get(c);if(n==null)return null;}return n;}
  static boolean contains(String s){Node n=walk(s);return n!=null&&n.end;}
  public static void main(String[] args){
    add("spring");add("springboot");
    assert walk("spr")!=null && !contains("spr");
    assert contains("spring") && !contains("summer");
    add("");assert contains("");
  }
}
```

JDK 17에서 접두사·정확 일치·없는 키·빈 문자열을 확인합니다. UTF-16 코드 유닛 기준의 단일 스레드 예제이며 정규화·자동완성 순위·삭제는 구현하지 않습니다.

## 정리

트라이는 공통 접두사를 따라 문자열을 저장하고 찾습니다. 경로와 단어 끝을 구분해야 짧은 접두사를 완전한 키로 오해하지 않습니다. 키를 찾는 시간과 모든 결과를 출력하는 비용은 다릅니다. 문자 표현과 결과 순서·개수, 메모리까지 요구에 맞게 설계해야 합니다.

## 꼬리 질문

### Q1. apple만 저장했다면 app도 정확 일치 검색에 성공해야 할까요?

그 경로는 접두사로 존재하지만 단어 끝 표시가 없으면 정확 일치는 아닙니다. 두 검색의 계약을 구분해야 합니다.

### Q2. 접두사 검색이 O(L)이면 자동완성 수만 개도 같은 시간일까요?

접두사 노드까지 가는 비용에 대한 설명입니다. 실제 결과를 열거하고 문자열을 만드는 데는 출력 크기에 따른 비용이 더 듭니다.

---

**참고 자료**

- [Princeton COS 226 Tries](https://www.cs.princeton.edu/courses/archive/spring13/cos226/lectures/summaries/52TriesSummary.html)
- [Java 17 HashMap](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/HashMap.html)
