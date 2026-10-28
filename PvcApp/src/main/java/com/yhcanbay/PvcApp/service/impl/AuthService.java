package com.yhcanbay.PvcApp.service.impl;

import com.yhcanbay.PvcApp.entity.*;
import com.yhcanbay.PvcApp.jwt.*;
import com.yhcanbay.PvcApp.repository.*;
import com.yhcanbay.PvcApp.security.*;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.time.*;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {
  private final CompanyUserRepository users;
  private final AuthSessionRepository sessions;
  private final RefreshTokenRepository tokens;
  private final BCryptPasswordEncoder passwords;
  private final JwtService jwt;
  private final LoginRateLimiter limiter;
  private final CurrentUser current;
  private final SecureRandom random = new SecureRandom();
  @jakarta.persistence.PersistenceContext private jakarta.persistence.EntityManager entityManager;
  private volatile String dummyHash;

  public record Issued(AuthResponse response, String cookie, Instant expiresAt) {}

  public record UserView(
      long userId, String username, String role, boolean mustChangePassword, boolean enabled) {}

  public UserView view(CompanyUser u) {
    return new UserView(
        u.getCompanyUserId(),
        u.getUsername(),
        u.getRole().name(),
        u.isMustChangePassword(),
        u.isEnabled());
  }

  @Transactional
  public Issued login(String name, String password, String ip) {
    String normalized = PasswordPolicy.username(name);
    // Serialize credential checks with password/status changes on this account.
    var user = users.lockedByUsername(normalized).orElse(null);
    limiter.check(ip, normalized);
    if (dummyHash == null) dummyHash = passwords.encode(UUID.randomUUID().toString());
    boolean length =
        password != null
            && password.length() <= 64
            && password.getBytes(StandardCharsets.UTF_8).length <= 72;
    boolean matched =
        passwords.matches(
            length ? password : "invalid", user == null ? dummyHash : user.getPassword());
    if (!length || !matched || user == null || !user.isEnabled()) {
      limiter.failed(normalized);
      throw ApiException.unauthorized();
    }
    limiter.success(normalized);
    var session = new AuthSession();
    session.setId(UUID.randomUUID());
    session.setUser(user);
    session.setCreatedAt(Instant.now());
    session.setExpiresAt(Instant.now().plusSeconds(86400));
    sessions.save(session);
    return issue(session);
  }

  // Invalid/replayed tokens must commit revocation instead of rolling the transaction back.
  @Transactional(noRollbackFor = ApiException.class)
  public Issued refresh(String raw) {
    var token = lookup(raw);
    if (token == null) throw ApiException.unauthorized();
    var session =
        sessions.locked(token.getSession().getId()).orElseThrow(ApiException::unauthorized);
    // Reload after the session lock: simultaneous requests must observe the first rotation.
    entityManager.refresh(token);
    if (token.getUsedAt() != null) {
      session.setRevokedAt(Instant.now());
      sessions.saveAndFlush(session);
      LoggerFactory.getLogger(AuthService.class)
          .warn(
              "event=refresh_replay actor={} session={}",
              session.getUser().getCompanyUserId(),
              session.getId());
      throw ApiException.unauthorized();
    }
    if (!session.active(Instant.now()) || !Instant.now().isBefore(token.getExpiresAt()))
      throw ApiException.unauthorized();
    token.setUsedAt(Instant.now());
    tokens.saveAndFlush(token);
    return issue(session);
  }

  private Issued issue(AuthSession session) {
    byte[] bytes = new byte[32];
    random.nextBytes(bytes);
    String secret = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    var t = new RefreshToken();
    t.setId(UUID.randomUUID());
    t.setSession(session);
    t.setTokenHash(hash(secret));
    t.setExpiresAt(session.getExpiresAt());
    tokens.save(t);
    var expiration = jwt.expiration(session);
    var u = session.getUser();
    return new Issued(
        new AuthResponse(
            jwt.generateToken(session, expiration),
            expiration,
            u.getCompanyUserId(),
            u.getUsername(),
            u.getRole().name(),
            u.isMustChangePassword()),
        t.getId() + "." + secret,
        session.getExpiresAt());
  }

  private RefreshToken lookup(String raw) {
    if (raw == null || raw.length() > 150) return null;
    try {
      var parts = raw.split("\\.", -1);
      if (parts.length != 2) return null;
      var t = tokens.findById(UUID.fromString(parts[0])).orElse(null);
      return t != null
              && MessageDigest.isEqual(
                  t.getTokenHash().getBytes(StandardCharsets.US_ASCII),
                  hash(parts[1]).getBytes(StandardCharsets.US_ASCII))
          ? t
          : null;
    } catch (IllegalArgumentException e) {
      return null;
    }
  }

  private String hash(String value) {
    try {
      return HexFormat.of()
          .formatHex(
              MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8)));
    } catch (NoSuchAlgorithmException e) {
      throw new IllegalStateException(e);
    }
  }

  @Transactional
  public void logout(String raw) {
    var token = lookup(raw);
    var sessionIds = new java.util.TreeSet<UUID>();
    if (token != null) sessionIds.add(token.getSession().getId());
    var authentication =
        org.springframework.security.core.context.SecurityContextHolder.getContext()
            .getAuthentication();
    if (authentication != null
        && authentication.getPrincipal() instanceof CurrentUser.Principal principal)
      sessionIds.add(principal.sessionId());
    for (var sessionId : sessionIds)
      sessions
          .locked(sessionId)
          .ifPresent(
              s -> {
                s.setRevokedAt(Instant.now());
                sessions.save(s);
              });
  }

  @Transactional
  public void changePassword(String oldPassword, String newPassword) {
    PasswordPolicy.validate(newPassword);
    var user = users.lockedById(current.id()).orElseThrow(ApiException::unauthorized);
    if (oldPassword == null
        || oldPassword.getBytes(StandardCharsets.UTF_8).length > 72
        || !passwords.matches(oldPassword, user.getPassword())
        || oldPassword.equals(newPassword)) throw ApiException.invalid();
    user.setPassword(passwords.encode(newPassword));
    user.setMustChangePassword(false);
    users.save(user);
    revokeUser(user.getCompanyUserId());
  }

  public UserView me() {
    return view(current.entity());
  }

  @Transactional
  public void revokeUser(long userId) {
    for (var session : sessions.findByUser_CompanyUserId(userId)) {
      session.setRevokedAt(Instant.now());
      sessions.save(session);
    }
  }
}
