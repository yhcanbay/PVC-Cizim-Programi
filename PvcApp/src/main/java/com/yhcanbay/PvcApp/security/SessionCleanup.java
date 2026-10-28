package com.yhcanbay.PvcApp.security;

import java.time.Instant;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.*;
import org.springframework.stereotype.Component;

@Component
@EnableScheduling
@RequiredArgsConstructor
public class SessionCleanup {
  private final JdbcTemplate jdbc;

  @Scheduled(initialDelay = 3600000, fixedDelay = 3600000)
  public void removeExpired() {
    jdbc.update(
        "delete from auth_session where expires_at < ?",
        java.sql.Timestamp.from(Instant.now().minusSeconds(86400)));
  }
}
