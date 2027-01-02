---
layout: post
title: Kafka 전달 의미와 중복 처리
date: 2027-01-02 00:00:00 +0900
topic_id: data-kafka-delivery
categories:
- Data-Engineering
tags:
- Kafka
description: 전달 의미는 장애가 났을 때 메시지 처리 효과가 유실되거나 반복될 수 있는지를 설명하는 계약입니다. 중요한 것은 메시지가 네트워크를
  몇 번 지나는지가 아니라 입력 위치와 업무 효과를 어디까지 함께 보장하는지입니다.
permalink: /topics/data-kafka-delivery/
github_url: https://github.com/js05157/cs-interview/blob/master/Data-Engineering/Kafka/data-kafka-delivery.md
content_type: cs
excerpt: ''
learning_format: five-section-v1
---

{% raw %}
## 정의

전달 의미는 장애가 났을 때 메시지 처리 효과가 유실되거나 반복될 수 있는지를 설명하는 계약입니다. 중요한 것은 메시지가 네트워크를 몇 번 지나는지가 아니라 입력 위치와 업무 효과를 어디까지 함께 보장하는지입니다.

## 설명

Consumer가 partition의 offset 42를 읽고 DB 잔액에 100을 더한 뒤, 다음 읽을 위치 43을 commit한다고 가정합니다. DB 커밋 뒤 offset commit 전에 멈추면 Kafka에는 42부터 읽어야 한다는 상태가 남을 수 있습니다. 재시작한 Consumer는 42를 다시 받아 같은 잔액을 또 바꿀 수 있습니다.

![offset 42의 DB 효과가 커밋됐지만 다음 위치 43을 Kafka에 커밋하기 전에 멈춰 재전달되는 순서](https://raw.githubusercontent.com/js05157/cs-interview/master/blog/assets/diagrams/data-kafka-delivery.svg?v=07d841c0bf8c)

그림에서 **DB 커밋과 Kafka offset commit 사이**가 중복의 창입니다. 반대로 offset을 먼저 commit한 뒤 DB 저장 전에 멈추면 처리하지 않은 메시지를 건너뛸 수 있습니다.

| 방식 | 장애 때의 선택 | 필요한 조건 |
| --- | --- | --- |
| At-most-once | 효과 전 위치 확정 등으로 유실 가능 | 중복 회피 대신 미처리 허용 |
| At-least-once | 효과 후 위치 확정 등으로 재처리 가능 | 중복 효과 방지 |
| Exactly-once | 지정한 상태·출력의 효과를 한 번으로 묶음 | 명시한 트랜잭션 경계와 소비 조건 |

Kafka 트랜잭션은 Kafka 출력과 소비 offset을 함께 다루는 경로에 사용할 수 있고 read_committed 같은 소비 조건도 필요합니다. 외부 DB·메일·결제는 자동 포함되지 않습니다. idempotent producer도 프로듀서 재시도의 중복을 다루며 앱의 새로운 send를 같은 업무로 자동 식별하지는 않습니다.

## 적용 예시

외부 DB에서는 **이벤트 ID 중복 기록과 업무 변경을 같은 트랜잭션**으로 묶을 수 있습니다. 다음 PostgreSQL SQL은 깨끗한 실습 DB에서 실행합니다. psql은 일반 테이블 결과를 표시하며 마지막 값은 잔액 100, 처리 기록 1개입니다.

```sql
CREATE TABLE inbox (event_id text PRIMARY KEY);
CREATE TABLE wallet (id int PRIMARY KEY, balance int NOT NULL);
INSERT INTO wallet VALUES (1, 0);
-- 첫 전달: 처음 기록한 이벤트만 잔액 변경
WITH accepted AS (
  INSERT INTO inbox VALUES ('event-1') ON CONFLICT DO NOTHING
  RETURNING event_id
) UPDATE wallet SET balance = balance + 100
  WHERE id = 1 AND EXISTS (SELECT 1 FROM accepted);
-- offset 미커밋 후 재전달: 같은 ID라 accepted가 비어 변경 0건
WITH accepted AS (
  INSERT INTO inbox VALUES ('event-1') ON CONFLICT DO NOTHING
  RETURNING event_id
) UPDATE wallet SET balance = balance + 100
  WHERE id = 1 AND EXISTS (SELECT 1 FROM accepted);
SELECT balance, (SELECT count(*) FROM inbox) AS processed FROM wallet;
```

각 WITH 문 하나가 원자적인 DB 작업입니다. 실제 앱에서 여러 업무 SQL이 필요하면 명시적인 트랜잭션으로 함께 묶습니다. 키는 업무·테넌트 범위와 요청 일치도 고려해야 하며 Kafka offset과 이 DB 문장이 하나의 트랜잭션인 것은 아닙니다. 별도 도구로 Kafka의 미커밋 재읽기와 PostgreSQL 중복 효과 방지를 검사하며 브로커 장애·exactly-once 트랜잭션 전체를 검증하는 실습은 아닙니다.

## 정리

offset commit은 소비 위치를 기록하며 외부 DB 저장과는 다른 경계입니다. DB 효과 뒤 commit 전에 멈추면 같은 입력이 다시 올 수 있습니다. 외부 DB에서는 이벤트 ID 기록과 업무 변경의 원자성으로 중복 효과를 막을 수 있습니다. Exactly-once라는 말에는 포함하는 상태와 출력의 범위를 함께 밝혀야 합니다.

## 꼬리 질문


<details class="cs-followup">
<summary>Q1. offset 42의 처리 후 보통 43을 commit하는 이유는 무엇일까요?</summary>
<div class="cs-followup-answer">
<p>commit 위치는 보통 다음에 읽을 위치를 뜻합니다. 처리 완료한 레코드의 번호와 재시작 위치를 구분해야 합니다.</p>
</div>
</details>

<details class="cs-followup">
<summary>Q2. DB 저장은 성공했는데 offset commit이 실패하면 어떤 복구가 필요할까요?</summary>
<div class="cs-followup-answer">
<p>재전달될 수 있으므로 같은 이벤트가 DB 효과를 다시 만들지 않게 해야 합니다. 중복 기록과 업무 변경도 한 원자적 경계로 보호해야 합니다.</p>
</div>
</details>

<details class="cs-followup">
<summary>Q3. Kafka 트랜잭션을 쓰면 원격 결제까지 자동으로 한 번만 수행될까요?</summary>
<div class="cs-followup-answer">
<p>Kafka 내부 출력·offset의 경계가 별도 결제 서비스까지 확장되지는 않습니다. 결제의 멱등 키·결과 조회와 복구 계약이 필요합니다.</p>
</div>
</details>

---

**참고 자료**

- [KafkaProducer 4.1 보장](https://kafka.apache.org/41/javadoc/org/apache/kafka/clients/producer/KafkaProducer.html)
- [Kafka 4.1 producer 설정](https://kafka.apache.org/41/configuration/producer-configs/)

- [KafkaConsumer: 위치와 수동 commit](https://kafka.apache.org/41/javadoc/org/apache/kafka/clients/consumer/KafkaConsumer.html)
- [PostgreSQL INSERT와 ON CONFLICT](https://www.postgresql.org/docs/17/sql-insert.html)

{% endraw %}
