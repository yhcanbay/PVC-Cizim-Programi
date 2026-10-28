package com.yhcanbay.PvcApp.controller.impl;

import com.yhcanbay.PvcApp.entity.*;
import com.yhcanbay.PvcApp.repository.CompanyUserRepository;
import com.yhcanbay.PvcApp.security.*;
import com.yhcanbay.PvcApp.seeder.PriceListSeeder;
import com.yhcanbay.PvcApp.service.impl.AuthService;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/admin/company-users")
@RequiredArgsConstructor
public class AdminController {
  private final CompanyUserRepository users;
  private final BCryptPasswordEncoder passwords;
  private final AuthService auth;
  private final CurrentUser current;
  private final PriceListSeeder prices;

  public record Create(String username, String password) {}

  public record Status(Boolean enabled) {}

  @GetMapping
  public Object list() {
    return users.findAll().stream().map(auth::view).toList();
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  @Transactional
  public Object create(@RequestBody Create request) {
    String name = PasswordPolicy.username(request.username());
    PasswordPolicy.validate(request.password());
    if (users.findByUsername(name).isPresent())
      throw new ApiException(HttpStatus.CONFLICT, "USERNAME_EXISTS");
    var u = new CompanyUser();
    u.setUsername(name);
    u.setPassword(passwords.encode(request.password()));
    u.setRole(UserRole.COMPANY_USER);
    u.setEnabled(true);
    u.setMustChangePassword(true);
    users.saveAndFlush(u);
    prices.seed(u);
    LoggerFactory.getLogger(AdminController.class)
        .info("event=account_created actor={} target={}", current.id(), u.getCompanyUserId());
    return auth.view(u);
  }

  @PatchMapping("/{id}/status")
  @Transactional
  public Object status(@PathVariable long id, @RequestBody Status request) {
    if (request.enabled() == null || current.id() == id) throw ApiException.invalid();
    var u = users.lockedById(id).orElseThrow(ApiException::missing);
    u.setEnabled(request.enabled());
    users.save(u);
    if (!request.enabled()) auth.revokeUser(id);
    LoggerFactory.getLogger(AdminController.class)
        .info(
            "event=account_status actor={} target={} enabled={}",
            current.id(),
            id,
            request.enabled());
    return auth.view(u);
  }
}
