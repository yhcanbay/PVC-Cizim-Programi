package com.yhcanbay.PvcApp.security;

import com.yhcanbay.PvcApp.entity.CompanyUser;
import com.yhcanbay.PvcApp.repository.CompanyUserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class CurrentUser {
  private final CompanyUserRepository users;

  public Principal principal() {
    var auth = SecurityContextHolder.getContext().getAuthentication();
    if (auth == null || !(auth.getPrincipal() instanceof Principal p))
      throw ApiException.unauthorized();
    return p;
  }

  public long id() {
    return principal().userId();
  }

  public CompanyUser entity() {
    return users.findById(id()).orElseThrow(ApiException::unauthorized);
  }

  public record Principal(long userId, String username, java.util.UUID sessionId) {}
}
