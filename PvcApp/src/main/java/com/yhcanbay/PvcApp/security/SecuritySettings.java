package com.yhcanbay.PvcApp.security;

import java.net.URI;
import java.util.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;

@Component
public class SecuritySettings {
  public final boolean secureCookies;
  public final String origin;

  public SecuritySettings(
      @Value("${app.public-origin}") String origin,
      @Value("${app.auth.secure-cookies:true}") boolean secure,
      @Value("${spring.datasource.password}") String password,
      Environment env) {
    this.origin = origin;
    this.secureCookies = secure;
    URI uri = URI.create(origin);
    boolean dev = Arrays.asList(env.getActiveProfiles()).contains("dev");
    boolean local = Set.of("localhost", "127.0.0.1", "[::1]").contains(uri.getHost());
    if (uri.getHost() == null
        || uri.getUserInfo() != null
        || uri.getQuery() != null
        || uri.getFragment() != null
        || !(uri.getPath().isEmpty() || uri.getPath().equals("/")))
      throw new IllegalStateException("PUBLIC_APP_ORIGIN must be an origin");
    if (!"https".equals(uri.getScheme()) && !(dev && local && "http".equals(uri.getScheme())))
      throw new IllegalStateException("HTTPS is required outside localhost dev profile");
    if (!secure && !(dev && local)) throw new IllegalStateException("Secure cookies are required");
    if (password == null
        || password.length() < 12
        || password.toLowerCase(Locale.ROOT).contains("change-this"))
      throw new IllegalStateException(
          "A non-placeholder DB_PASSWORD of at least 12 characters is required");
  }

  public String cookieName() {
    return secureCookies ? "__Host-pvc_refresh" : "pvc_refresh";
  }
}
