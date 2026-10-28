package com.yhcanbay.PvcApp.seeder;

import com.yhcanbay.PvcApp.entity.*;
import com.yhcanbay.PvcApp.repository.CompanyUserRepository;
import com.yhcanbay.PvcApp.security.PasswordPolicy;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@Order(1)
@RequiredArgsConstructor
public class CompanyUserSeeder implements CommandLineRunner {
  private final CompanyUserRepository users;
  private final BCryptPasswordEncoder passwords;

  @Value("${INITIAL_ADMIN_USERNAME:}")
  private String username;

  @Value("${INITIAL_ADMIN_PASSWORD:}")
  private String password;

  public void run(String... args) {
    if (users.count() > 0) return;
    String name = PasswordPolicy.username(username);
    PasswordPolicy.validate(password);
    if (password.toLowerCase(java.util.Locale.ROOT).contains("change-this"))
      throw new IllegalStateException("Bootstrap password must be replaced");
    var u = new CompanyUser();
    u.setUsername(name);
    u.setPassword(passwords.encode(password));
    u.setRole(UserRole.SYSTEM_ADMIN);
    u.setEnabled(true);
    u.setMustChangePassword(true);
    users.save(u);
  }
}
