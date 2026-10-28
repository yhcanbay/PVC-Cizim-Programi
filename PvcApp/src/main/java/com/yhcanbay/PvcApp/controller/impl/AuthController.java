package com.yhcanbay.PvcApp.controller.impl;

import com.yhcanbay.PvcApp.jwt.AuthRequest;
import com.yhcanbay.PvcApp.security.*;
import com.yhcanbay.PvcApp.service.impl.AuthService;
import jakarta.servlet.http.*;
import java.time.*;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
public class AuthController {
  private final AuthService auth;
  private final SecuritySettings settings;

  @GetMapping("/auth/csrf")
  public Map<String, String> csrf(CsrfToken token) {
    return Map.of("token", token.getToken(), "headerName", token.getHeaderName());
  }

  @PostMapping("/authenticate")
  public Object login(
      @RequestBody AuthRequest body, HttpServletRequest request, HttpServletResponse response) {
    var issued = auth.login(body.getUsername(), body.getPassword(), request.getRemoteAddr());
    setCookie(response, issued.cookie(), issued.expiresAt());
    return issued.response();
  }

  @PostMapping("/refresh")
  public Object refresh(HttpServletRequest request, HttpServletResponse response) {
    try {
      var issued = auth.refresh(raw(request));
      setCookie(response, issued.cookie(), issued.expiresAt());
      return issued.response();
    } catch (ApiException e) {
      setCookie(response, "", Instant.EPOCH);
      throw e;
    }
  }

  @PostMapping("/logout")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void logout(HttpServletRequest request, HttpServletResponse response) {
    auth.logout(raw(request));
    setCookie(response, "", Instant.EPOCH);
  }

  @GetMapping("/auth/me")
  public Object me() {
    return auth.me();
  }

  public record PasswordChange(String currentPassword, String newPassword) {}

  @PutMapping("/auth/password")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void password(@RequestBody PasswordChange request, HttpServletResponse response) {
    auth.changePassword(request.currentPassword(), request.newPassword());
    setCookie(response, "", Instant.EPOCH);
  }

  private String raw(HttpServletRequest r) {
    if (r.getCookies() != null)
      for (var c : r.getCookies())
        if (c.getName().equals(settings.cookieName())) return c.getValue();
    return null;
  }

  private void setCookie(HttpServletResponse response, String value, Instant expiry) {
    response.addHeader(
        HttpHeaders.SET_COOKIE,
        ResponseCookie.from(settings.cookieName(), value)
            .httpOnly(true)
            .secure(settings.secureCookies)
            .sameSite("Lax")
            .path("/")
            .maxAge(Math.max(0, Duration.between(Instant.now(), expiry).getSeconds()))
            .build()
            .toString());
  }
}
