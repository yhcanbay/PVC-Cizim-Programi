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
        // Subtracting as long: 1e2147483647 would overflow int and pass.
        || (long) value.precision() - value.scale() > 12
        || value.scale() > 8) throw ApiException.invalid();
  }

  /** An amount in whole kuruş. */
  public static void price(BigDecimal value) {
    money(value);
    if (value.stripTrailingZeros().scale() > 2) throw ApiException.invalid();
  }
}
