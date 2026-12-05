---
layout: post
title: GC 로그와 튜닝 판단
date: 2026-12-05 00:00:00 +0900
topic_id: java-gc-tuning
categories:
- Java
tags:
- JVM
description: GC 튜닝은 지연·처리량·메모리 목표 사이의 균형을 맞추는 작업입니다. 옵션부터 바꾸기보다 실제 병목이 GC인지와 현재 JDK·수집기·부하를
  먼저 확인해야 합니다.
permalink: /topics/java-gc-tuning/
github_url: https://github.com/js05157/cs-interview/blob/master/Java/JVM/java-gc-tuning.md
content_type: cs
excerpt: ''
learning_format: five-section-v1
---

{% raw %}
## 정의

GC 튜닝은 지연·처리량·메모리 목표 사이의 균형을 맞추는 작업입니다. 옵션부터 바꾸기보다 실제 병목이 GC인지와 현재 JDK·수집기·부하를 먼저 확인해야 합니다.

## 설명

HotSpot JDK 17의 G1 로그에서는 원인·종류·정지 시간·수집 전후 사용량을 읽고 요청 지연과 CPU·할당률에 맞춰 봅니다. Full GC 한 번이나 힙 증가만으로 장애·누수라고 단정하지 않습니다. 반복 수집 뒤 잔존량이 늘면 보존 경로가 중요한 단서입니다.

정지 목표는 보장 시간이 아니며 목표를 낮추면 CPU·공간·처리량 비용이 늘 수 있습니다. GC 시간의 합을 줄여도 서비스 p99가 좋아진다고 보장하지 않습니다.

같은 부하와 워밍업 조건에서 한 번에 제한된 변경을 비교합니다. 지연·처리량·오류·메모리의 회귀 기준과 되돌릴 조건을 정하고 JDK·수집기가 다른 옵션을 그대로 복사하지 않습니다.

## 적용 예시

작은 G1 합성 부하에서 데이터 보존과 GC 로그 이벤트 존재를 확인합니다. 아래 관찰 명령은 운영 권장 설정이나 p99 개선의 근거가 아닙니다.

```java
import java.util.*;
public class GcPressureDemo {
  public static void main(String[] args){
    Deque<byte[]> live=new ArrayDeque<>();
    for(int i=0;i<80;i++){
      byte[] block=new byte[512*1024];block[0]=(byte)i;live.addLast(block);
      if(live.size()>4)live.removeFirst();
    }
    assert live.size()==4;
    assert live.getLast()[0]==79;
    System.out.println("retained blocks="+live.size());
  }
}
```

JDK 17에서 프로그램의 보존 데이터와 실행을 확인합니다. 추가 관찰은 `java -Xms32m -Xmx32m -XX:+UseG1GC -Xlog:gc* -cp <컴파일 경로> GcPressureDemo`로 수행하고 로그의 GC 이벤트 존재만 검사합니다. 이 작은 합성 부하는 운영 튜닝 값·p99 개선의 근거가 아닙니다.

## 정리

GC 로그는 수집 동작을 서비스의 지연과 연결하는 단서입니다. 실제 병목을 확인한 뒤 목표 간 비용을 고려해 바꾸어야 합니다. 정지 목표나 로컬 GC 이벤트가 운영 성능 향상의 보장은 아닙니다. 같은 조건의 전후 측정과 회귀 기준으로 판단합니다.

## 꼬리 질문


<details class="cs-followup">
<summary>Q1. G1 정지 목표를 절반으로 낮추면 응답 지연도 절반일까요?</summary>
<div class="cs-followup-answer">
<p>목표는 보장이 아니며 요청 지연에는 다른 병목도 포함됩니다. 추가 GC 작업의 CPU·처리량 비용까지 측정해야 합니다.</p>
</div>
</details>

<details class="cs-followup">
<summary>Q2. Full GC가 한 번 보이면 바로 수집기를 바꾸어야 할까요?</summary>
<div class="cs-followup-answer">
<p>발생 원인·빈도·정지 시간과 실제 업무 영향을 먼저 확인합니다. 객체 보존 문제나 다른 자원 병목이라면 옵션 교체만으로 해결되지 않을 수 있습니다.</p>
</div>
</details>

---

**참고 자료**

- [G1 공식 튜닝](https://docs.oracle.com/en/java/javase/17/gctuning/garbage-first-garbage-collector-tuning.html)

{% endraw %}
