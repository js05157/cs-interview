---
layout: post
title: 선언적 트랜잭션과 전파
date: 2026-12-06 00:00:00 +0900
topic_id: spring-transactions
categories:
- Spring
tags:
- Spring-Core
description: 선언적 트랜잭션은 메서드 경계의 설정을 이용해 DB 작업의 시작·참여·커밋·롤백을 관리하는 방식입니다. Spring의 기본
  프록시 방식에서는 실제 호출이 트랜잭션 프록시를 거쳐야 그 설정이 적용됩니다.
permalink: /topics/spring-transactions/
github_url: https://github.com/js05157/cs-interview/blob/master/Spring/Spring-Core/spring-transactions.md
content_type: cs
excerpt: ''
learning_format: five-section-v1
---

{% raw %}
## 정의

선언적 트랜잭션은 메서드 경계의 설정을 이용해 DB 작업의 시작·참여·커밋·롤백을 관리하는 방식입니다. Spring의 기본 프록시 방식에서는 실제 호출이 트랜잭션 프록시를 거쳐야 그 설정이 적용됩니다.

## 설명

호출자가 Bean의 프록시를 부르면 트랜잭션 처리기가 설정을 읽고 트랜잭션 매니저를 통해 자원을 연결합니다. 대상 메서드를 실행한 뒤 정상 종료면 커밋하고, 롤백 대상 예외가 밖으로 나오면 롤백합니다. 기본 규칙은 RuntimeException·Error 중심이며 checked 예외는 별도 규칙을 검토합니다.

![외부 fail 호출은 트랜잭션 프록시를 거쳐 롤백되지만, 외부 트랜잭션 없는 self의 this.fail 호출은 advice를 우회하는 비교](https://raw.githubusercontent.com/js05157/cs-interview/master/blog/assets/diagrams/spring-transactions.svg?v=e2b434b40b5c)

그림 아래의 self는 트랜잭션 설정이 없는 메서드이며 **외부 트랜잭션도 없는 실습**입니다. 대상 안의 this.fail 호출은 프록시를 다시 거치지 않습니다. 이 조건에서는 JDBC INSERT가 auto-commit되어 예외가 나도 행이 남습니다. 이미 외부 트랜잭션이 있다면 결과가 달라지므로 자기 호출은 언제나 트랜잭션이 없다는 뜻이 아닙니다.

직접 new한 객체나 프록시가 가로챌 수 없는 메서드도 애노테이션만으로 처리되지 않습니다. REQUIRED는 기존 트랜잭션에 참여하고 rollback-only가 되면 예외를 잡아도 표시가 사라지지 않습니다. REQUIRES_NEW는 독립 자원과 추가 연결이 필요할 수 있습니다. readOnly는 보편적 쓰기 차단 장치가 아니며 새 스레드나 원격 결제가 자동으로 같은 DB 트랜잭션에 포함되지는 않습니다.

## 적용 예시

기존 JUnit을 그대로 유지합니다. 저장소 루트에서 `mvn -B -f examples/spring-lab/pom.xml -Dtest=TransactionsTest test`로 실행합니다. 예외 자체보다 그 뒤의 **행 개수 0과 1**을 비교하세요.

```java
package study;
import org.junit.jupiter.api.Test;
import org.springframework.context.annotation.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.*;
import org.springframework.transaction.annotation.*;
import javax.sql.DataSource;
import static org.junit.jupiter.api.Assertions.*;
public class TransactionsTest {
  public static class Service {
    final JdbcTemplate jdbc;Service(JdbcTemplate j){jdbc=j;}
    @Transactional public void fail(){jdbc.update("insert into tx_sample values (1)");throw new IllegalStateException();}
    public void self(){fail();}
  }
  @Configuration(proxyBeanMethods=false) @EnableTransactionManagement static class Config {
    @Bean DataSource ds(){return new DriverManagerDataSource("jdbc:h2:mem:txsample;DB_CLOSE_DELAY=-1","sa","");}
    @Bean JdbcTemplate jdbc(DataSource ds){return new JdbcTemplate(ds);}
    @Bean DataSourceTransactionManager transactionManager(DataSource ds){return new DataSourceTransactionManager(ds);}
    @Bean Service service(JdbcTemplate jdbc){return new Service(jdbc);}
  }
  @Test void rollbackAndSelfCall(){
    try(var c=new AnnotationConfigApplicationContext(Config.class)){
      var jdbc=c.getBean(JdbcTemplate.class);jdbc.execute("drop table if exists tx_sample");jdbc.execute("create table tx_sample(id int)");
      var service=c.getBean(Service.class);
      assertThrows(IllegalStateException.class,service::fail);
      assertEquals(0,jdbc.queryForObject("select count(*) from tx_sample",Integer.class));
      assertThrows(IllegalStateException.class,service::self);
      assertEquals(1,jdbc.queryForObject("select count(*) from tx_sample",Integer.class));
    }
  }
}
```

service.fail은 프록시의 트랜잭션에서 INSERT 후 예외가 나므로 0건이고, service.self 안의 this.fail은 위 조건에서 프록시를 우회하므로 1건입니다. JUnit assertion을 확인하는 시험이라 콘솔 출력이나 java -ea는 필요하지 않습니다. H2의 이 호출·롤백 경계를 검사하며 전파 모드별 동시 연결·운영 DB 잠금·원격 부작용은 검증하지 않습니다.

## 정리

선언적 트랜잭션은 애노테이션의 존재보다 실제 호출 경계에서 효과가 결정됩니다. 외부 프록시 호출과 대상 내부 자기 호출은 다른 경로입니다. 기존 트랜잭션의 유무와 예외·전파 규칙도 결과에 영향을 줍니다. DB 롤백과 외부 업무 복구를 구분하고 적용 경계를 테스트해야 합니다.

## 꼬리 질문


<details class="cs-followup">
<summary>Q1. 같은 fail인데 외부 호출과 this.fail의 결과가 왜 다를까요?</summary>
<div class="cs-followup-answer">
<p>기본 프록시 방식에서 this 호출은 트랜잭션 advice를 다시 거치지 않습니다. 실습은 외부 트랜잭션도 없어 JDBC auto-commit 결과가 남습니다.</p>
</div>
</details>

<details class="cs-followup">
<summary>Q2. 자기 호출이면 기존 트랜잭션에도 참여하지 못할까요?</summary>
<div class="cs-followup-answer">
<p>이미 실행 중인 트랜잭션 자원을 사용하고 있을 수 있습니다. 새로운 메서드의 advice가 적용되지 않는 것과 기존 경계의 존재는 구분해야 합니다.</p>
</div>
</details>

<details class="cs-followup">
<summary>Q3. 안쪽 REQUIRED 예외를 잡으면 바깥 커밋은 항상 가능할까요?</summary>
<div class="cs-followup-answer">
<p>공유 트랜잭션이 rollback-only로 표시됐다면 catch로 되돌아가지 않습니다. 최종 커밋 결과와 실제 자원 경계를 확인해야 합니다.</p>
</div>
</details>

---

**참고 자료**

- [Spring Framework 6.2 공식 문서](https://docs.spring.io/spring-framework/reference/6.2/data-access/transaction/declarative/annotations.html)
- [Spring Framework 6.2 공식 문서](https://docs.spring.io/spring-framework/reference/6.2/data-access/transaction/declarative/tx-propagation.html)

{% endraw %}
