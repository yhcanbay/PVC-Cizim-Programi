package com.yhcanbay.PvcApp.security;

import java.nio.charset.StandardCharsets;
import java.util.Locale;

public final class PasswordPolicy {
  private PasswordPolicy() {}

  public static String username(String name) {
    if (name == null) throw ApiException.invalid();
    String n = name.strip().toLowerCase(Locale.ROOT);
    if (!n.matches("[a-z0-9._-]{3,64}")) throw ApiException.invalid();
    return n;
  }

  public static void validate(String value) {
    if (value == null
        || value.length() < 12
        || value.length() > 64
        || value.getBytes(StandardCharsets.UTF_8).length > 72) throw ApiException.invalid();
  }
}
