---
layout: post
title: 예외 처리와 자원 관리
date: 2026-12-28 00:00:00 +0900
topic_id: java-exceptions
categories:
- Java
tags:
- Language
description: 예외는 메서드가 정상 결과 대신 실패 정보를 전달하는 Java의 제어 흐름입니다. checked 예외에는 처리·선언 의무가
  있지만 unchecked라고 무시하거나 복구할 수 없다는 뜻은 아닙니다.
permalink: /topics/java-exceptions/
github_url: https://github.com/js05157/cs-interview/blob/master/Java/Language/java-exceptions.md
content_type: cs
excerpt: ''
learning_format: five-section-v1
---

{% raw %}
## 정의

예외는 메서드가 정상 결과 대신 실패 정보를 전달하는 Java의 제어 흐름입니다. checked 예외에는 처리·선언 의무가 있지만 unchecked라고 무시하거나 복구할 수 없다는 뜻은 아닙니다.

## 설명

try-with-resources는 AutoCloseable 자원을 선언한 역순으로 닫습니다. 본문이 먼저 실패하면 그 예외를 유지하고 close의 실패를 suppressed로 첨부합니다. 본문이 정상이면 close 실패가 주 예외가 될 수 있습니다.

finally의 return이나 throw는 원래 결과를 덮을 수 있습니다. 모든 Throwable을 잡거나 실패를 무조건 null로 바꾸기보다 복구 가능한 경계에서 처리하고 감쌀 때 cause를 보존합니다. InterruptedException은 정책에 따라 전달하거나 interrupt 상태를 복구하여 중지 신호를 삼키지 않습니다.

외부 응답에는 내부 스택과 민감 정보를 그대로 보내지 않습니다. 한 실패를 여러 계층에서 반복 로그하지 않고 업무 오류와 결함을 구분하며, 재시도는 실패 시점과 멱등성까지 보고 결정합니다.

## 적용 예시

두 자원의 종료 순서와 본문·close 예외가 함께 발생할 때의 주 예외와 suppressed를 확인합니다. 외부 연결 없이 제어 흐름을 재현하는 예제입니다.

```java
public class ResourceDemo {
  static class R implements AutoCloseable {
    final String name;R(String n){name=n;}
    public void close()throws Exception{throw new Exception("close-"+name);}
  }
  public static void main(String[] args){
    try(R a=new R("a");R b=new R("b")){
      throw new IllegalStateException("body");
    }catch(Exception e){
      assert e instanceof IllegalStateException;
      assert e.getSuppressed().length==2;
      assert e.getSuppressed()[0].getMessage().equals("close-b");
      assert e.getSuppressed()[1].getMessage().equals("close-a");
    }
  }
}
```

JDK 17에서 본문 예외 보존·자원 종료 역순·suppressed 예외를 확인합니다. 외부 파일이나 연결을 만들지 않는 제어 흐름 실험입니다.

## 정리

예외 처리는 실패 정보를 보존하면서 복구할 경계를 정하는 일입니다. 자원 정리 중 실패도 원래 실패와 함께 다뤄야 합니다. 정리 코드가 기존 결과를 덮거나 중지 신호를 삼키지 않도록 주의해야 합니다. 사용자 응답과 진단 로그의 공개 범위도 별도로 정합니다.

## 꼬리 질문


<details class="cs-followup">
<summary>Q1. 본문과 close가 모두 실패하면 어느 예외를 먼저 확인할까요?</summary>
<div class="cs-followup-answer">
<p>try-with-resources에서는 본문의 실패가 주 예외로 유지됩니다. 종료 실패는 suppressed에 붙으므로 함께 확인해야 합니다.</p>
</div>
</details>

<details class="cs-followup">
<summary>Q2. unchecked 예외니까 모든 계층에서 잡고 null을 반환해도 될까요?</summary>
<div class="cs-followup-answer">
<p>성공과 실패를 호출자가 구분하지 못하게 만들 수 있습니다. 복구 가능한 경계에서 의미 있는 오류 계약을 정하고 원인을 보존해야 합니다.</p>
</div>
</details>

---

**참고 자료**

- [Oracle try-with-resources](https://docs.oracle.com/javase/tutorial/essential/exceptions/tryResourceClose.html)

{% endraw %}
