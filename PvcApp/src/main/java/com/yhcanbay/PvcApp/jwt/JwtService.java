package com.yhcanbay.PvcApp.jwt;

import com.yhcanbay.PvcApp.entity.AuthSession;
import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import java.time.Instant;
import java.util.*;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class JwtService {
  private final SecretKey key;

  public JwtService(@Value("${jwt.secret}") String secret) {
    byte[] bytes;
    try {
      bytes = Base64.getDecoder().decode(secret);
    } catch (IllegalArgumentException e) {
      throw new IllegalStateException("JWT_SECRET must be Base64");
    }
    if (bytes.length < 32 || secret.contains("change-this"))
      throw new IllegalStateException("JWT_SECRET must contain at least 32 random bytes");
    try {
      String fingerprint =
          HexFormat.of()
              .formatHex(java.security.MessageDigest.getInstance("SHA-256").digest(bytes));
      if (fingerprint.equals("a9314cebb23317a6dfd3e0ed9899747067cec4a8357e4a85259323bd6cf0f8fd"))
        throw new IllegalStateException("A previously exposed JWT signing key cannot be reused");
    } catch (java.security.NoSuchAlgorithmException e) {
      throw new IllegalStateException("SHA-256 is required", e);
    }
    key = Keys.hmacShaKeyFor(bytes);
  }

  public Instant expiration(AuthSession s) {
    var max = Instant.now().plusSeconds(900);
    return s.getExpiresAt().isBefore(max) ? s.getExpiresAt() : max;
  }

  public String generateToken(AuthSession s, Instant expiration) {
    return Jwts.builder()
        .subject(s.getUser().getCompanyUserId().toString())
        .issuer("pvc-app")
        .audience()
        .add("pvc-web")
        .and()
        .claim("sid", s.getId().toString())
        .issuedAt(Date.from(Instant.now()))
        .expiration(Date.from(expiration))
        .id(UUID.randomUUID().toString())
        .signWith(key, Jwts.SIG.HS256)
        .compact();
  }

  public Claims claims(String token) {
    var signed =
        Jwts.parser()
            .verifyWith(key)
            .requireIssuer("pvc-app")
            .requireAudience("pvc-web")
            .build()
            .parseSignedClaims(token);
    if (!"HS256".equals(signed.getHeader().getAlgorithm()))
      throw new JwtException("Unsupported algorithm");
    return signed.getPayload();
  }
}
