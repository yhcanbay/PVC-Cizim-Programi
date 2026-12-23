package com.yhcanbay.PvcApp.model;

import java.math.BigDecimal;
import java.util.Collections;
import java.util.EnumMap;
import java.util.Map;

/** Quantities per product. Drawings are in whole millimetres, so every quantity is exact. */
public class Materials {
  private final Map<Product, BigDecimal> quantities = new EnumMap<>(Product.class);

  public void add(Product product, BigDecimal quantity) {
    if (quantity.signum() != 0) quantities.merge(product, quantity, BigDecimal::add);
  }

  public void addPiece(Product product) {
    add(product, BigDecimal.ONE);
  }

  public void addLength(Product product, int millimetres) {
    add(product, BigDecimal.valueOf(millimetres, 3));
  }

  public void addPerimeter(Product product, int width, int height) {
    addLength(product, 2 * (width + height));
  }

  public void addArea(Product product, int width, int height) {
    add(product, BigDecimal.valueOf((long) width * height, 6));
  }

  /** Adds another drawing's materials for the number of units ordered. */
  public void addAll(Materials other, int units) {
    other.quantities.forEach((p, quantity) -> add(p, quantity.multiply(BigDecimal.valueOf(units))));
  }

  public BigDecimal of(Product product) {
    return quantities.getOrDefault(product, BigDecimal.ZERO);
  }

  public BigDecimal profileLength() {
    return quantities.entrySet().stream()
        .filter(entry -> entry.getKey().isProfile())
        .map(Map.Entry::getValue)
        .reduce(BigDecimal.ZERO, BigDecimal::add);
  }

  public Map<Product, BigDecimal> asMap() {
    return Collections.unmodifiableMap(quantities);
  }
}
