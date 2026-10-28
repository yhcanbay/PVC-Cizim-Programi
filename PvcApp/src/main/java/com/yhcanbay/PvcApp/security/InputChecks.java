package com.yhcanbay.PvcApp.security;

import java.math.BigDecimal;

public final class InputChecks {
  private InputChecks() {}

  public static void text(String value, int max, boolean required) {
    if ((required && (value == null || value.isBlank()))
        || (value != null && (value.length() > max || value.indexOf(0) >= 0)))
      throw ApiException.invalid();
  }

  public static void money(BigDecimal value) {
    if (value == null
        || value.signum() < 0
        || value.precision() - value.scale() > 12
        || value.scale() > 8) throw ApiException.invalid();
  }

  public static void price(float value) {
    if (!Float.isFinite(value) || value < 0 || value > 999999999999f) throw ApiException.invalid();
  }
}
