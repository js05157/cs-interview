---
layout: post
title: B-Tree 인덱스
date: 2026-12-09 00:00:00 +0900
topic_id: db-btree-index
categories:
- Database
tags:
- Index
description: B-Tree 계열 인덱스는 정렬된 키를 여러 갈래로 나눠 필요한 데이터 범위를 찾는 접근 경로입니다. B+Tree형 구조에서는
  내부 페이지가 탐색 범위를 안내하고 리프 페이지에 검색할 키와 행 위치 정보가 모입니다.
permalink: /topics/db-btree-index/
github_url: https://github.com/js05157/cs-interview/blob/master/Database/Index/db-btree-index.md
content_type: cs
excerpt: ''
learning_format: five-section-v1
---

{% raw %}
## 정의

B-Tree 계열 인덱스는 정렬된 키를 여러 갈래로 나눠 필요한 데이터 범위를 찾는 접근 경로입니다. B+Tree형 구조에서는 내부 페이지가 탐색 범위를 안내하고 리프 페이지에 검색할 키와 행 위치 정보가 모입니다.

## 설명

루트의 경계 키와 조건을 비교해 하위 페이지를 고르고 리프까지 내려갑니다. 범위 조회는 시작 키를 찾은 뒤 인접한 리프를 따라 필요한 구간을 읽습니다. 높은 분기 수로 트리 높이를 낮추는 것이 많은 행을 처음부터 검사하는 것과 다른 점입니다.

![경계 키 5000·5011로 리프 범위를 고르고 5000~5010의 키와 행 위치를 읽는 B+Tree형 탐색](https://raw.githubusercontent.com/js05157/cs-interview/master/blog/assets/diagrams/db-btree-index.svg?v=8d987c149fb6)

그림에서 5000~5010에 해당하는 리프 범위를 따라가 보세요. PostgreSQL의 B-tree 인덱스는 일반적으로 힙 행 위치를 참조하며 필요한 값과 MVCC 가시성에 따라 힙 접근도 필요합니다. 모든 리프가 전체 행을 담거나 모든 DB의 물리 배치가 같은 것은 아닙니다.

몇 행만 찾을 때는 유리해도 테이블 대부분을 읽으면 인덱스와 행을 오가는 비용 때문에 Seq Scan이 저렴할 수 있습니다. 쓰기에는 인덱스 유지·공간·페이지 분할 비용이 추가됩니다. 인덱스가 있어도 항상 사용되거나 더 빠른 것은 아니며 정렬 계약은 ORDER BY로 명시합니다.

## 적용 예시

빈 PostgreSQL 17 실습 DB의 psql에서 실행합니다. 같은 10,000행·같은 조회를 price 인덱스 생성 전후로 비교합니다.

```sql
CREATE TABLE product_demo (id integer PRIMARY KEY, price integer NOT NULL);
INSERT INTO product_demo SELECT g, g FROM generate_series(1, 10000) AS g;
ANALYZE product_demo;
-- price 인덱스 없음: 같은 조건의 계획 먼저 확인
EXPLAIN (ANALYZE, BUFFERS)
SELECT id FROM product_demo
WHERE price BETWEEN 5000 AND 5010 ORDER BY price;
CREATE INDEX product_price_idx ON product_demo USING btree (price);
ANALYZE product_demo;
-- 인덱스 추가 뒤 같은 조회
EXPLAIN (ANALYZE, BUFFERS)
SELECT id FROM product_demo
WHERE price BETWEEN 5000 AND 5010 ORDER BY price;
DO $$ BEGIN
    ASSERT (SELECT count(*) FROM product_demo WHERE price BETWEEN 5000 AND 5010) = 11;
END $$;
```

이 데이터의 기본 설정 실습에서는 생성 전 Seq Scan과 Sort, 생성 후 product_price_idx의 Index Scan을 관찰합니다. 두 조회 모두 실제 반환 행은 11개입니다. Seq Scan은 조건 밖 행도 검사하고 Index Scan은 조건 범위로 접근합니다. EXPLAIN의 추정 rows와 actual rows를 비교하고 BUFFERS는 접근한 블록을 봅니다. 실행 시간·캐시 상태·계획은 통계와 설정에 따라 달라지므로 대표 관찰을 모든 환경의 보장으로 읽지 않습니다.

## 정리

B-Tree 계열 인덱스는 경계 키로 필요한 리프 범위를 좁혀 탐색합니다. 범위 조회는 시작 위치와 인접 리프를 이용할 수 있지만 실제 행·가시성 확인 비용도 있습니다. 실행 계획을 전후 비교하면 어떤 접근이 달라졌는지 볼 수 있습니다. 인덱스의 읽기 이점과 쓰기·공간 비용을 실제 조회 조건에서 판단해야 합니다.

## 꼬리 질문


<details class="cs-followup">
<summary>Q1. 범위의 시작 키를 찾은 뒤 매번 루트부터 다시 내려가야 할까요?</summary>
<div class="cs-followup-answer">
<p>B+Tree형 구조는 인접 리프를 따라 범위를 이어 읽을 수 있습니다. 실제 페이지 구조와 접근 방식은 사용하는 DB 구현을 확인해야 합니다.</p>
</div>
</details>

<details class="cs-followup">
<summary>Q2. price 인덱스를 추가했는데 Seq Scan이면 오류일까요?</summary>
<div class="cs-followup-answer">
<p>결과가 많거나 통계·비용 조건에 따라 순차 접근이 더 저렴할 수 있습니다. 실제 반환 비율과 계획·읽은 블록을 함께 확인해야 합니다.</p>
</div>
</details>

<details class="cs-followup">
<summary>Q3. Index Scan을 관찰했다면 ORDER BY 없이도 정렬이 보장될까요?</summary>
<div class="cs-followup-answer">
<p>특정 실행에서 보인 순서가 쿼리 계약은 아닙니다. 필요한 순서는 ORDER BY로 명시해야 합니다.</p>
</div>
</details>

---

**참고 자료**

- [PostgreSQL 17: B-Tree Indexes](https://www.postgresql.org/docs/17/btree.html)
- [PostgreSQL 17: Indexes and ORDER BY](https://www.postgresql.org/docs/17/indexes-ordering.html)

{% endraw %}
