---
layout: post
title: TCP 신뢰성과 흐름 제어
date: 2026-12-03 00:00:00 +0900
topic_id: net-tcp-reliability
categories:
- Network
tags:
- TCP-IP
description: TCP는 바이트의 순서 번호와 확인 응답, 재전송으로 순서 있는 바이트 스트림을 제공하는 전송 프로토콜입니다. 흐름 제어는
  수신자가 받아들일 수 있는 양에 맞춰 전송을 제한하는 기능입니다.
permalink: /topics/net-tcp-reliability/
github_url: https://github.com/js05157/cs-interview/blob/master/Network/TCP-IP/net-tcp-reliability.md
content_type: cs
excerpt: ''
learning_format: five-section-v1
---

{% raw %}
## 정의

TCP는 바이트의 순서 번호와 확인 응답, 재전송으로 순서 있는 바이트 스트림을 제공하는 전송 프로토콜입니다. 흐름 제어는 수신자가 받아들일 수 있는 양에 맞춰 전송을 제한하는 기능입니다.

## 설명

송신자는 보낸 바이트 중 아직 확인되지 않은 범위를 보관합니다. 수신자의 누적 ACK는 연속 수신한 마지막 바이트 다음 번호를 알려줍니다. 따라서 seq=1001, 길이 100인 데이터가 도착하면 다음 기대 위치는 1101입니다.

![100바이트 구간 손실로 누적 ACK가 1101에 머물고 재전송 뒤 1301로 전진하는 TCP 시퀀스 예](https://raw.githubusercontent.com/js05157/cs-interview/master/blog/assets/diagrams/net-tcp-reliability.svg?v=571cece5f497)

그림에서 [1101,1201) 구간이 사라지고 뒤의 [1201,1301)만 도착하면 누적 ACK는 아직 1101에 머뭅니다. 필요한 중복 ACK 조건이 모이면 빠른 재전송을 할 수 있고, 충분한 피드백이 없으면 재전송 타이머가 만료되어 다시 보냅니다. 중복 ACK 하나만으로 항상 재전송하는 것은 아니며 SACK 같은 확장과 실제 알고리즘에 따라 처리도 달라집니다.

수신 윈도우 rwnd는 수신 버퍼 여유를 나타내고 혼잡 윈도우 cwnd는 네트워크 경로의 혼잡을 제어합니다. 송신량은 둘의 제한과 이미 전송 중인 양을 함께 봅니다. 수신 버퍼가 넉넉해도 경로가 혼잡하면 전송을 줄여야 합니다. TCP ACK는 애플리케이션 처리나 DB 커밋의 확인이 아닙니다.

## 적용 예시

그림은 연결 수립이 끝난 뒤의 단순화한 전송 예입니다. 세그먼트 하나에 100바이트를 실었다고 가정하며 실제 분할 크기·도착 순서·재전송 시각을 고정한 실행 결과는 아닙니다.

| 순서 | 수신한 구간 | 다음 누적 ACK | 이유 |
| --- | --- | --- | --- |
| 1 | [1001,1101) | 1101 | 앞 100바이트 연속 수신 |
| 2 | [1101,1201) 손실 | 새 ACK 없음 | 해당 데이터 미도착 |
| 3 | [1201,1301) | 1101 | 중간 공백 때문에 전진 불가 |
| 4 | [1101,1201) 재전송 | 1301 | 뒤 구간을 보관했다면 공백이 메워짐 |

마지막 ACK 1301은 두 구간을 연속으로 확보했다는 의미입니다. ACK 자체가 유실돼 같은 데이터가 다시 와도 TCP는 순서 번호로 중복 바이트를 구분합니다. 실제 패킷 손실·재전송을 캡처한 시험이 아니라 RFC 기반 시나리오입니다. 응용 메시지의 길이 경계는 별도지만 이 글에서는 재전송 원리에 집중합니다.

## 정리

TCP는 바이트 번호로 순서를 추적하고 누적 ACK로 연속 수신 범위를 알립니다. 공백이 남으면 뒤 데이터가 와도 ACK가 전진하지 못할 수 있으며 피드백이나 타이머에 따라 재전송합니다. 흐름 제어는 수신자 버퍼를, 혼잡 제어는 네트워크 경로를 보호합니다. 전송 계층의 수신 확인을 업무 완료와 혼동하지 않아야 합니다.

## 꼬리 질문


<details class="cs-followup">
<summary>Q1. seq=1001인 100바이트를 받으면 왜 ACK가 1101일까요?</summary>
<div class="cs-followup-answer">
<p>누적 ACK는 연속으로 받은 범위 다음의 기대 바이트 번호입니다. 마지막 바이트의 번호와 다음 기대 번호를 구분합니다.</p>
</div>
</details>

<details class="cs-followup">
<summary>Q2. 뒤 구간이 도착했는데 ACK가 그대로면 무엇을 의심할까요?</summary>
<div class="cs-followup-answer">
<p>앞쪽 바이트의 공백이 아직 메워지지 않았을 수 있습니다. 누적 ACK는 단순히 가장 큰 도착 번호가 아닙니다.</p>
</div>
</details>

<details class="cs-followup">
<summary>Q3. 수신 윈도우가 크면 네트워크가 혼잡해도 많이 보내도 될까요?</summary>
<div class="cs-followup-answer">
<p>수신 버퍼 여유와 경로 혼잡은 다른 제한입니다. 혼잡 제어와 이미 전송 중인 양까지 고려해야 합니다.</p>
</div>
</details>

---

**참고 자료**

- [RFC 9293: TCP reliability and receive window](https://www.rfc-editor.org/rfc/rfc9293.html)
- [RFC 6298: TCP retransmission timer](https://www.rfc-editor.org/rfc/rfc6298.html)

{% endraw %}
