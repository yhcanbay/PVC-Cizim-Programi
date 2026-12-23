package com.yhcanbay.PvcApp;

import static org.junit.jupiter.api.Assertions.*;

import com.yhcanbay.PvcApp.model.*;
import com.yhcanbay.PvcApp.security.*;
import java.math.BigDecimal;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.*;

class QuotePricingTests {
  static QuotePricing.Row row(String quantity, String price) {
    return new QuotePricing.Row(
        Product.TEK_CAM, new BigDecimal(quantity), "m2", new BigDecimal(price));
  }

  static void assertAmounts(QuotePricing pricing, String subtotal, String kdv, String total) {
    assertEquals(new BigDecimal(subtotal), pricing.subtotal());
    assertEquals(new BigDecimal(kdv), pricing.kdvAmount());
    assertEquals(new BigDecimal(total), pricing.total());
  }

  @Test
  void theSubtotalIsTheSumOfThePrintedRows() {
    // 0.333 each: unrounded they add up to 0.999, printed they add up to 0.99.
    var rows = List.of(row("0.333", "1"), row("0.333", "1"), row("0.333", "1"));
    assertAmounts(QuotePricing.of(rows, 0), "0.99", "0.00", "0.99");
  }

  @Test
  void halfKurusRoundsUp() {
    // As floating point 1.005 is slightly smaller than 1.005 and would round down.
    assertEquals(new BigDecimal("1.01"), row("1.005", "1").totalPrice());
  }

  @ParameterizedTest
  @CsvSource({
    "0,0.00,1000.00",
    "1,10.00,1010.00",
    "10,100.00,1100.00",
    "20,200.00,1200.00"
  })
  void vatIsAddedAtTheChosenRate(int rate, String kdv, String total) {
    assertAmounts(QuotePricing.of(List.of(row("10", "100")), rate), "1000.00", kdv, total);
  }

  @ParameterizedTest
  @CsvSource({
    "0,10000,10000.00,0.00",
    "1,10000,9900.99,99.01",
    "10,10000,9090.91,909.09",
    "20,10000,8333.33,1666.67"
  })
  void aTypedTotalIsKeptAndTheRestIsWorkedBack(
      int rate, String typed, String subtotal, String kdv) {
    var pricing = QuotePricing.withTotal(List.of(row("1", "1")), rate, new BigDecimal(typed));
    assertAmounts(pricing, subtotal, kdv, "10000.00");
  }

  @Test
  void anEmptyQuoteIsZero() {
    assertAmounts(QuotePricing.of(List.of(), 20), "0.00", "0.00", "0.00");
  }

  @ParameterizedTest
  @ValueSource(strings = {"-1", "0.005", "1e13", "1e2147483647", "1e-2147483647"})
  void unusablePricesAreRejected(String price) {
    assertThrows(ApiException.class, () -> InputChecks.price(new BigDecimal(price)));
  }

  @ParameterizedTest
  @ValueSource(strings = {"0", "199.9", "234.50", "12.5000", "999999999999.99"})
  void pricesInKurusAreAccepted(String price) {
    assertDoesNotThrow(() -> InputChecks.price(new BigDecimal(price)));
  }
}
