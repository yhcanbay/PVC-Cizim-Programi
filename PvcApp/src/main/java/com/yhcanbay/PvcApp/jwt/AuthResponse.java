package com.yhcanbay.PvcApp.jwt;

import java.time.Instant;

public record AuthResponse(
    String accessToken,
    Instant expiresAt,
    long userId,
    String username,
    String role,
    boolean mustChangePassword) {
  @Override
  public String toString() {
    return "AuthResponse[userId=" + userId + "]";
  }
}
