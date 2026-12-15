---
layout: post
title: 복합 인덱스와 커버링 인덱스
date: 2026-12-16 00:00:00 +0900
topic_id: db-composite-index
categories:
- Database
tags:
- Index
description: 복합 인덱스는 여러 열을 정해진 순서의 키로 관리하는 인덱스입니다. 커버링은 특정 조회에 필요한 값을 인덱스가 제공한다는 관계를
  말하므로 복합 키와 같은 뜻은 아닙니다.
permalink: /topics/db-composite-index/
github_url: https://github.com/js05157/cs-interview/blob/master/Database/Index/db-composite-index.md
content_type: cs
excerpt: ''
learning_format: five-section-v1
---

{% raw %}
## 정의

복합 인덱스는 여러 열을 정해진 순서의 키로 관리하는 인덱스입니다. 커버링은 특정 조회에 필요한 값을 인덱스가 제공한다는 관계를 말하므로 복합 키와 같은 뜻은 아닙니다.

## 설명

PostgreSQL 17 B-Tree에서 키는 첫 열, 같으면 다음 열 순서로 정렬됩니다. 선행 열의 동등 조건과 그 뒤 범위 조건이 탐색 구간을 좁히는 데 중요하며, 후행 필터가 항상 같은 효과를 내지는 않습니다. 선행 조건이 없으면 어떤 인덱스 접근도 불가능하다는 뜻은 아닙니다.

INCLUDE는 검색 키와 별개로 반환할 값을 보관할 수 있습니다. 고유 인덱스에서도 INCLUDE 열이 검색 키의 고유성에 포함되는 것은 아닙니다.

필요한 값이 인덱스에 있어도 PostgreSQL의 MVCC 가시성 확인 때문에 heap 접근이 남을 수 있습니다. Index Only Scan이라는 계획 이름만 보지 말고 Heap Fetches와 갱신·용량 비용을 확인합니다.

## 적용 예시

고객 조건과 시간 정렬·반환 열을 함께 다루는 PostgreSQL 예제입니다. VACUUM은 트랜잭션 블록 밖에서 실행하며 합성 데이터의 계획을 관찰합니다.

```sql
CREATE TABLE order_demo (
    id integer PRIMARY KEY,
    customer_id integer NOT NULL,
    created_at integer NOT NULL,
    total integer NOT NULL
);
INSERT INTO order_demo SELECT g, g % 100, g, g * 10
FROM generate_series(1, 10000) AS g;
CREATE INDEX order_customer_time_idx
ON order_demo (customer_id, created_at DESC) INCLUDE (total);
VACUUM (ANALYZE) order_demo;
EXPLAIN (ANALYZE, BUFFERS)
SELECT created_at, total FROM order_demo
WHERE customer_id = 7 ORDER BY created_at DESC LIMIT 5;
DO $$ BEGIN
    ASSERT (SELECT max(created_at) FROM order_demo WHERE customer_id = 7) = 9907;
END $$;
```

시간을 정수로 단순화한 합성 데이터입니다. 실제 계획의 인덱스 이름과 Heap Fetches 등을 확인하되 이 실험의 결과를 모든 운영 테이블에 일반화하지 않습니다. VACUUM은 트랜잭션 블록 밖에서 실행합니다.

## 정리

복합 인덱스의 열 순서는 검색 구간과 정렬 활용을 바꿉니다. 커버링은 그 조회에 필요한 값이 인덱스에 있는지를 말합니다. 값이 모두 있어도 가시성 확인으로 테이블을 읽을 수 있습니다. 필터·정렬·반환 요구와 실제 Heap Fetches, 쓰기 비용을 함께 비교해야 합니다.

## 꼬리 질문


<details class="cs-followup">
<summary>Q1. 반환 열을 모두 INCLUDE에 넣으면 테이블 접근이 항상 0이 될까요?</summary>
<div class="cs-followup-answer">
<p>아닙니다. PostgreSQL은 가시성 맵에서 판단할 수 없는 페이지의 행을 heap에서 확인할 수 있습니다.</p>
</div>
</details>

<details class="cs-followup">
<summary>Q2. 단일 열 인덱스 두 개가 있으면 같은 열들의 복합 인덱스와 같을까요?</summary>
<div class="cs-followup-answer">
<p>같다고 가정할 수 없습니다. 복합 키의 정렬과 탐색 범위, 여러 인덱스를 결합하는 방식은 실제 계획에서 차이가 납니다.</p>
</div>
</details>

---

**참고 자료**

- [PostgreSQL 17: Multicolumn Indexes](https://www.postgresql.org/docs/17/indexes-multicolumn.html)
- [PostgreSQL 17: Index-Only Scans and Covering Indexes](https://www.postgresql.org/docs/17/indexes-index-only-scans.html)

{% endraw %}
