---
layout: post
title: 실행 계획과 조인 전략
date: 2026-12-20 00:00:00 +0900
topic_id: db-execution-plan
categories:
- Database
tags:
- Query
description: 실행 계획은 DB가 SQL을 처리하기 위해 선택한 스캔·조인·정렬 등의 작업 순서와 구조입니다. 통계로 예상한 계획과 실제
  실행 결과를 비교하면 느린 이유를 좁힐 수 있습니다.
permalink: /topics/db-execution-plan/
github_url: https://github.com/js05157/cs-interview/blob/master/Database/Query/db-execution-plan.md
content_type: cs
excerpt: ''
learning_format: five-section-v1
---

{% raw %}
## 정의

실행 계획은 DB가 SQL을 처리하기 위해 선택한 스캔·조인·정렬 등의 작업 순서와 구조입니다. 통계로 예상한 계획과 실제 실행 결과를 비교하면 느린 이유를 좁힐 수 있습니다.

## 설명

옵티마이저는 조건과 통계로 중간 결과의 행 수를 추정하고 접근 경로·조인 순서를 비교합니다. 추정이 크게 틀리면 불리한 방법을 고를 수 있어 데이터 분포와 통계도 확인해야 합니다.

Nested Loop는 바깥 행마다 안쪽을 찾고, Hash Join은 한쪽에 해시 구조를 만든 뒤 비교합니다. Merge Join은 정렬된 양쪽을 순서대로 맞춥니다. 바깥 결과가 작고 안쪽 탐색이 효율적이면 Nested Loop도 좋은 선택이므로 이름만으로 우열을 정하지 않습니다.

EXPLAIN ANALYZE는 실제로 실행합니다. cost는 일반적으로 밀리초가 아닌 상대 추정 단위이며, 부모·자식 시간이나 반복 노드를 단순 합산하지 않습니다. 변경 SQL이라면 데이터 변경과 되돌릴 수 없는 부작용도 먼저 확인합니다.

## 적용 예시

합성 데이터의 집계 조인에서 실제 계획과 추정·실제 행 수를 관찰합니다. 같은 데이터·캐시·동시성 조건에서 비교하며 특정 조인 방식이나 운영 성능 수치를 만들어 넣지 않습니다.

```sql
CREATE TABLE customer_demo (id integer PRIMARY KEY, region integer NOT NULL);
CREATE TABLE purchase_demo (id integer PRIMARY KEY, customer_id integer NOT NULL, amount integer NOT NULL);
INSERT INTO customer_demo SELECT g, g % 10 FROM generate_series(1, 1000) AS g;
INSERT INTO purchase_demo SELECT g, (g % 1000) + 1, 10 FROM generate_series(1, 10000) AS g;
CREATE INDEX purchase_customer_idx ON purchase_demo(customer_id);
ANALYZE customer_demo;
ANALYZE purchase_demo;
EXPLAIN (ANALYZE, BUFFERS)
SELECT c.region, sum(p.amount)
FROM customer_demo c JOIN purchase_demo p ON p.customer_id = c.id
WHERE c.region = 1 GROUP BY c.region;
DO $$ BEGIN
    ASSERT (SELECT sum(p.amount) FROM customer_demo c
            JOIN purchase_demo p ON p.customer_id = c.id WHERE c.region = 1) = 10000;
END $$;
```

실제 선택한 조인과 행 수를 관찰합니다. 특정 조인 방법을 강제로 고정하거나 성능 수치를 만들어 넣지 않습니다. 변경 SQL에 ANALYZE를 붙이면 변경도 실행되므로 테스트 경계와 부작용을 먼저 확인해야 합니다.

## 정리

실행 계획은 DB가 선택한 처리 경로를 보여 줍니다. 추정 행 수와 실제 처리량의 차이가 튜닝의 중요한 단서입니다. 조인 이름이나 인덱스 사용 여부 하나만으로 좋은 계획이라고 판단할 수는 없습니다. 실제 실행을 포함하는 검사인지와 부작용을 먼저 확인한 뒤 전체 비용을 비교합니다.

## 꼬리 질문


<details class="cs-followup">
<summary>Q1. 계획에 Nested Loop가 보이면 항상 Hash Join으로 바꿔야 할까요?</summary>
<div class="cs-followup-answer">
<p>아닙니다. 바깥 행 수가 적고 안쪽 인덱스 탐색이 효율적이면 Nested Loop가 더 적절할 수 있습니다.</p>
</div>
</details>

<details class="cs-followup">
<summary>Q2. UPDATE에 EXPLAIN ANALYZE를 붙여도 데이터는 바뀌지 않을까요?</summary>
<div class="cs-followup-answer">
<p>실제 UPDATE가 실행됩니다. 테스트 경계와 롤백되지 않을 수 있는 부작용까지 확인한 뒤 실행해야 합니다.</p>
</div>
</details>

---

**참고 자료**

- [PostgreSQL 17: Using EXPLAIN](https://www.postgresql.org/docs/17/using-explain.html)
- [PostgreSQL 17: Index Types](https://www.postgresql.org/docs/17/indexes-types.html)

{% endraw %}
