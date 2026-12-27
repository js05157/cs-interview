---
layout: post
title: 정규화와 비정규화
date: 2026-12-27 00:00:00 +0900
topic_id: db-normalization
categories:
- Database
tags:
- Modeling
description: 정규화는 데이터의 키와 종속 관계를 분석해 불필요한 중복과 변경 이상을 줄이는 설계 과정입니다. 비정규화는 특정 조회 요구를
  위해 중복이나 미리 계산한 값을 의도적으로 두는 선택입니다.
permalink: /topics/db-normalization/
github_url: https://github.com/js05157/cs-interview/blob/master/Database/Modeling/db-normalization.md
content_type: cs
excerpt: ''
learning_format: five-section-v1
---

{% raw %}
## 정의

정규화는 데이터의 키와 종속 관계를 분석해 불필요한 중복과 변경 이상을 줄이는 설계 과정입니다. 비정규화는 특정 조회 요구를 위해 중복이나 미리 계산한 값을 의도적으로 두는 선택입니다.

## 설명

주문마다 현재 고객 이름을 복사하면 이름 변경 때 여러 행을 함께 수정해야 합니다. 고객과 주문의 책임을 분리하면 현재 이름은 한 곳에서 관리할 수 있습니다. 반면 주문 당시 주소는 보존해야 할 과거 사실이므로 현재 주소와 값이 같아도 업무 의미가 다릅니다.

정규형은 테이블 수가 아니라 후보키와 함수적 종속으로 판단합니다. 대리키 하나를 추가해도 업무상 부분·이행 종속이 사라지지는 않습니다. 엄밀한 3NF는 각 비자명한 종속의 결정자가 슈퍼키이거나 결정되는 속성이 후보키의 일부인지 확인합니다.

JOIN이 있다는 이유만으로 실패한 설계나 느린 쿼리는 아닙니다. 비정규화가 필요하면 원본·갱신 주체·허용 지연과 다시 계산할 방법을 정하고 조회와 변경 비용을 함께 측정합니다.

## 적용 예시

현재 고객 이름을 한 곳에서 바꾸고 주문과 연결해 읽는 기존 SQL입니다. 주문 당시 이름의 역사적 보존 요구까지 완성한 스키마로 해석하지 않습니다.

```sql
CREATE TABLE customer_profile (
    id integer PRIMARY KEY,
    current_name text NOT NULL
);
CREATE TABLE customer_order (
    id integer PRIMARY KEY,
    customer_id integer NOT NULL REFERENCES customer_profile(id)
);
INSERT INTO customer_profile VALUES (1, 'sample');
INSERT INTO customer_order VALUES (10, 1), (11, 1);
UPDATE customer_profile SET current_name = 'updated' WHERE id = 1;
DO $$ BEGIN
    ASSERT (SELECT count(*) FROM customer_order o
            JOIN customer_profile c ON c.id = o.customer_id
            WHERE c.current_name = 'updated') = 2;
END $$;
```

현재 이름의 관리 지점을 한 곳에 두는 예제입니다. 주문 당시 이름을 영구 보존해야 하는 요구라면 별도 스냅샷 속성의 의미를 정의해야 합니다. 위 스키마를 모든 주문 시스템의 완성 모델로 제시하지 않습니다.

## 정리

정규화는 업무의 종속 관계에 맞춰 변경 책임을 정리합니다. 값이 같다는 이유만으로 현재 정보와 과거 사실을 같은 데이터로 합치면 안 됩니다. 비정규화는 조회를 돕지만 중복 갱신과 복구 책임을 추가합니다. 실제 병목을 확인한 뒤 재계산할 수 있는 구조로 선택해야 합니다.

## 꼬리 질문


<details class="cs-followup">
<summary>Q1. 주문 당시 주소를 따로 보관하는 것도 무조건 잘못된 중복일까요?</summary>
<div class="cs-followup-answer">
<p>현재 주소와 다른 역사적 사실일 수 있습니다. 업무 의미와 보존 요구를 먼저 확인해야 합니다.</p>
</div>
</details>

<details class="cs-followup">
<summary>Q2. 고객명 복사본을 여러 곳에 두기로 했다면 무엇을 함께 정할까요?</summary>
<div class="cs-followup-answer">
<p>어느 값이 원본인지와 누가 언제 복사본을 갱신하는지 정해야 합니다. 불일치가 생겼을 때 검증하고 재구축할 방법도 필요합니다.</p>
</div>
</details>

---

**참고 자료**

- [Microsoft Learn: Database normalization basics](https://learn.microsoft.com/en-us/previous-versions/troubleshoot/microsoft-365/microsoft-365-apps/access/database-normalization-description)
- [PostgreSQL 17: Constraints](https://www.postgresql.org/docs/17/ddl-constraints.html)

{% endraw %}
