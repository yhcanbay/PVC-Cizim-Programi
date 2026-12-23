package com.yhcanbay.PvcApp.model;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

/** The rows and totals of a quote. Every amount is rounded to kuruş, so printed rows add up. */
public record QuotePricing(
    List<Row> items, BigDecimal subtotal, int kdvRate, BigDecimal kdvAmount, BigDecimal total) {

  /** The VAT percentages a quote can use. */
  public static final List<Integer> KDV_RATES = List.of(0, 1, 10, 20);

  public record Row(
      Product productName,
      BigDecimal quantity,
      String unit,
      BigDecimal unitPrice,
      BigDecimal totalPrice) {

    public Row(Product productName, BigDecimal quantity, String unit, BigDecimal unitPrice) {
      this(productName, quantity, unit, unitPrice, round(quantity.multiply(unitPrice)));
    }
  }

  public static QuotePricing of(List<Row> rows, int kdvRate) {
    var subtotal = rows.stream().map(Row::totalPrice).reduce(round(BigDecimal.ZERO), BigDecimal::add);
    var kdv = kdvOf(subtotal, kdvRate);
    return new QuotePricing(rows, subtotal, kdvRate, kdv, subtotal.add(kdv));
  }

  /** Works the subtotal and VAT back from a total the user typed by hand. */
  public static QuotePricing withTotal(List<Row> rows, int kdvRate, BigDecimal typedTotal) {
    var total = round(typedTotal);
    var subtotal =
        total.divide(BigDecimal.valueOf(100L + kdvRate, 2), 2, RoundingMode.HALF_UP);
    return new QuotePricing(rows, subtotal, kdvRate, total.subtract(subtotal), total);
  }

  public static BigDecimal kdvOf(BigDecimal subtotal, int kdvRate) {
    return round(subtotal.multiply(BigDecimal.valueOf(kdvRate, 2)));
  }

  private static BigDecimal round(BigDecimal amount) {
    return amount.setScale(2, RoundingMode.HALF_UP);
  }
}
