---
layout: post
title: TCP 혼잡 제어
date: 2026-12-08 00:00:00 +0900
topic_id: net-congestion
categories:
- Network
tags:
- TCP-IP
description: 혼잡 제어는 네트워크 경로가 감당할 수 있는 양에 맞춰 송신량을 조절하는 기능입니다. 수신자의 버퍼를 보호하는 흐름 제어와는
  제한하는 대상이 다릅니다.
permalink: /topics/net-congestion/
github_url: https://github.com/js05157/cs-interview/blob/master/Network/TCP-IP/net-congestion.md
content_type: cs
excerpt: ''
learning_format: five-section-v1
---

{% raw %}
## 정의

혼잡 제어는 네트워크 경로가 감당할 수 있는 양에 맞춰 송신량을 조절하는 기능입니다. 수신자의 버퍼를 보호하는 흐름 제어와는 제한하는 대상이 다릅니다.

## 설명

수신자가 빨라도 중간 링크가 포화되면 손실과 지연이 커질 수 있습니다. TCP는 혼잡 윈도우 cwnd 등을 조절하고, 실제 추가 송신량은 수신 윈도우와 이미 전송한 양 등에도 제한됩니다.

고전 모델의 slow start는 작은 양에서 시작해 ACK 피드백으로 빠르게 늘립니다. 이후 더 완만한 증가와 손실·타임아웃·ECN 등의 회복 처리를 사용하지만 세부 정책은 Reno·CUBIC 등 알고리즘에 따라 다릅니다. 매 RTT 정확히 두 배나 모든 손실이 혼잡이라는 보장도 아닙니다.

윈도우를 크게 해도 링크나 DB 처리 속도가 한계라면 빨라지지 않습니다. 처리량뿐 아니라 RTT·손실·재전송·큐 지연을 함께 관찰해야 합니다.

## 적용 예시

송신 한도가 수신 윈도우와 혼잡 윈도우 중 어느 쪽에 제한되는지 계산합니다. 실제 운영 알고리즘이나 속도 측정이 아닌 제한 관계의 예입니다.

```python
# 윈도우 제한을 설명하는 단순 모형. TCP 혼잡 제어 구현은 아닙니다.
def remaining_budget(cwnd, receive_window, in_flight):
    return max(0, min(cwnd, receive_window) - in_flight)

assert remaining_budget(12000, 20000, 8000) == 4000
assert remaining_budget(12000, 6000, 4000) == 2000
assert remaining_budget(12000, 6000, 8000) == 0
```

수신자 여유가 커도 혼잡 윈도우가 제한할 수 있고, 반대도 가능합니다. 실제 구현에는 윈도우 갱신·재전송·송신 시점 제어 등이 추가됩니다.

## 정리

혼잡 제어는 경로 상태의 피드백으로 과도한 송신을 조절합니다. 수신자 여유가 충분해도 네트워크 경로가 한계일 수 있습니다. 흐름 제어와 혼잡 제어는 함께 적용되는 서로 다른 제한입니다. 알고리즘 이름이나 큰 윈도우만으로 성능 향상을 판단하지 말고 처리량과 지연을 측정해야 합니다.

## 꼬리 질문


<details class="cs-followup">
<summary>Q1. 수신 윈도우만 늘리면 전송이 빨라질까요?</summary>
<div class="cs-followup-answer">
<p>혼잡 윈도우나 링크 대역폭이 한계라면 그렇지 않습니다. 애플리케이션의 처리 속도도 별도 제한이 될 수 있습니다.</p>
</div>
</details>

<details class="cs-followup">
<summary>Q2. UDP를 쓰면 혼잡을 고려하지 않아도 될까요?</summary>
<div class="cs-followup-answer">
<p>공유 네트워크 경로의 용량은 그대로 제한되어 있습니다. UDP 위의 프로토콜도 요구에 맞는 전송 속도 조절이 필요합니다.</p>
</div>
</details>

---

**참고 자료**

- [RFC 5681: TCP Congestion Control](https://www.rfc-editor.org/rfc/rfc5681.html)
- [Linux man-pages: tcp(7), congestion control options](https://man7.org/linux/man-pages/man7/tcp.7.html)

{% endraw %}
