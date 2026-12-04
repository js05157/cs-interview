---
layout: post
title: DB 락과 동시성 제어
date: 2026-12-04 00:00:00 +0900
topic_id: db-locking
categories:
- Database
tags:
- Transaction
description: DB 락은 같은 데이터에 충돌하는 작업이 동시에 진행되지 않도록 조정하는 수단입니다. 동시성 제어는 먼저 잠그거나 버전 충돌을
  검출하는 등 방식으로 잘못된 갱신을 막습니다.
permalink: /topics/db-locking/
github_url: https://github.com/js05157/cs-interview/blob/master/Database/Transaction/db-locking.md
content_type: cs
excerpt: ''
learning_format: five-section-v1
---

{% raw %}
## 정의

DB 락은 같은 데이터에 충돌하는 작업이 동시에 진행되지 않도록 조정하는 수단입니다. 동시성 제어는 먼저 잠그거나 버전 충돌을 검출하는 등 방식으로 잘못된 갱신을 막습니다.

## 설명

비관적 방식은 필요한 자원을 잠근 뒤 작업하고, 낙관적 방식은 읽은 버전이 그대로인지 조건부 갱신에서 확인합니다. 버전 조건 UPDATE가 0행을 바꾸었다면 행 부재나 버전 불일치 등 업무 의미를 구분해야 합니다.

락에는 보호 대상과 모드·유지 기간이 있습니다. 여러 자원을 반대 순서로 얻으면 비관적 락에서도 교착 상태가 생길 수 있으므로 순서를 맞추고 트랜잭션을 짧게 유지합니다.

락 대기를 시간 제한으로 끝내도 업무가 성공한 것은 아닙니다. DB의 오류 후 트랜잭션 상태를 확인하고 재조회·전체 재시도와 외부 부작용의 중복을 다룹니다. 충돌률과 유지할 불변식에 맞춰 제약·잠금·조건부 갱신을 선택합니다.

## 적용 예시

두 PostgreSQL 연결에서 행 잠금으로 B가 기다리다 시간 제한에 걸리고, A가 끝나면 다시 진행하는 순서를 확인합니다. 코드의 연결 표시를 따라 실행하며 예상한 잠금 오류만 검증용으로 처리합니다.

```sql
-- session: setup
CREATE TABLE stock_demo (id integer PRIMARY KEY, quantity integer NOT NULL);
INSERT INTO stock_demo VALUES (1, 10);
```

```sql
-- session: A
BEGIN;
SELECT quantity FROM stock_demo WHERE id = 1 FOR UPDATE;
```

```sql
-- session: B
BEGIN;
SET LOCAL lock_timeout = '200ms';
DO $$ BEGIN
    BEGIN
        UPDATE stock_demo SET quantity = quantity - 1 WHERE id = 1;
        RAISE EXCEPTION 'expected lock timeout';
    EXCEPTION WHEN lock_not_available THEN
        NULL;
    END;
END $$;
ROLLBACK;
```

```sql
-- session: A
UPDATE stock_demo SET quantity = quantity - 1 WHERE id = 1;
COMMIT;
```

```sql
-- session: B
UPDATE stock_demo SET quantity = quantity - 1 WHERE id = 1;
DO $$ BEGIN
    ASSERT (SELECT quantity FROM stock_demo WHERE id = 1) = 8;
END $$;
```

B의 첫 갱신은 대기 제한에 걸리고, A가 끝난 뒤에는 진행됩니다. 모든 예외를 무시하는 운영 코드를 제안하는 것이 아니라 예상한 락 오류만 잡는 검증용 예제입니다.

## 정리

DB 동시성 제어는 충돌하는 변경이 업무 규칙을 깨뜨리지 않게 합니다. 먼저 잠그는 방식과 충돌 시 실패시키는 방식은 서로 다른 비용이 있습니다. 락이 있어도 긴 대기와 교착 상태는 발생할 수 있습니다. 오류를 무시하기보다 트랜잭션 경계와 안전한 복구 방법을 정해야 합니다.

## 꼬리 질문


<details class="cs-followup">
<summary>Q1. 낙관적 UPDATE가 0행을 바꾸었으면 무조건 성공으로 반환해도 될까요?</summary>
<div class="cs-followup-answer">
<p>아닙니다. 버전 충돌인지 대상 부재인지 등 조건 불일치를 업무 계약에 맞게 해석해야 합니다.</p>
</div>
</details>

<details class="cs-followup">
<summary>Q2. 락을 잡은 채 외부 API를 오래 기다리면 어떤 문제가 생길까요?</summary>
<div class="cs-followup-answer">
<p>그 데이터가 필요한 다른 트랜잭션까지 오래 묶일 수 있습니다. 업무 원자성에 필요한 범위를 지키면서 외부 대기와 잠금 시간을 줄여야 합니다.</p>
</div>
</details>

---

**참고 자료**

- [PostgreSQL 17: Explicit Locking](https://www.postgresql.org/docs/17/explicit-locking.html)
- [PostgreSQL 17: Transaction Isolation](https://www.postgresql.org/docs/17/transaction-iso.html)

{% endraw %}
