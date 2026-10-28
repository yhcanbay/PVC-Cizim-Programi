package com.yhcanbay.PvcApp.config;

import java.nio.charset.StandardCharsets;
import java.sql.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.flyway.autoconfigure.FlywayMigrationStrategy;
import org.springframework.context.annotation.*;
import org.springframework.core.io.ClassPathResource;

@Configuration
public class MigrationConfig {
  @Bean
  FlywayMigrationStrategy checkedMigration(
      @Value("${app.migration.baseline-approved:false}") boolean approved) {
    return flyway -> {
      try (var connection = flyway.getConfiguration().getDataSource().getConnection()) {
        boolean legacy;
        try (var statement = connection.createStatement();
            var rows =
                statement.executeQuery(
                    "select to_regclass('public.company_user') is not null and"
                        + " to_regclass('public.flyway_schema_history') is null")) {
          rows.next();
          legacy = rows.getBoolean(1);
        }
        if (legacy) {
          if (!approved)
            throw new IllegalStateException(
                "Legacy database requires backup, preflight and explicit"
                    + " LEGACY_BASELINE_APPROVED=true");
          connection.setReadOnly(true);
          String sql;
          try (var resource =
              new ClassPathResource("db/migration/V2__Firm_isolation_and_sessions.sql")
                  .getInputStream()) {
            sql = new String(resource.readAllBytes(), StandardCharsets.UTF_8);
          }
          try (var statement = connection.createStatement()) {
            statement.execute(sql.substring(0, sql.indexOf("UPDATE company_user")));
          }
          db.migration.V3__Verify_legacy_PDF_files.verify(connection, false);
          flyway.baseline();
        }
      } catch (Exception e) {
        throw new IllegalStateException(
            "Migration preflight failed ("
                + e.getClass().getSimpleName()
                + "). Check migration runbook; no automatic repair.",
            e);
      }
      flyway.migrate();
    };
  }
}
