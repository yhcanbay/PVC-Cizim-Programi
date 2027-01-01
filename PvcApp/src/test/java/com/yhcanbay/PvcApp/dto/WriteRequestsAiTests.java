package com.yhcanbay.PvcApp.dto;

import static org.junit.jupiter.api.Assertions.*;

import com.yhcanbay.PvcApp.security.ApiException;
import java.math.BigDecimal;
import org.junit.jupiter.api.Test;

class WriteRequestsAiTests {

  @Test
  void jobUpdateDto_shouldMapCorrectly() {
    var update = new WriteRequests.JobUpdate("Job Name", "Job Address", "ONAYLANDI", 5L);
    var dto = update.dto();
    
    assertNotNull(dto);
    assertEquals("Job Name", dto.getJobName());
    assertEquals("Job Address", dto.getJobAddress());
    assertEquals("ONAYLANDI", dto.getStateName());
    assertEquals(5L, dto.getCustomerId());
  }

  @Test
  void priceCreateDto_shouldMapWhenPriceNotNull() {
    var create = new WriteRequests.PriceCreate("VAL", BigDecimal.TEN, "unit");
    var dto = create.dto();
    
    assertNotNull(dto);
    assertEquals("VAL", dto.getValue());
    assertEquals(BigDecimal.TEN, dto.getPrice());
    assertEquals("unit", dto.getUnit());
  }

  @Test
  void priceCreateDto_shouldThrowWhenPriceNull() {
    var create = new WriteRequests.PriceCreate("VAL", null, "unit");
    assertThrows(ApiException.class, create::dto);
  }

  @Test
  void measureUpdateDto_shouldMapWhenRequiredPresent() {
    var update = new WriteRequests.MeasureUpdate(1L, 2, 100, 200, "data");
    var dto = update.dto();
    
    assertNotNull(dto);
    assertEquals(1L, dto.getJobId());
    assertEquals(2, dto.getQuantity());
    assertEquals(100, dto.getEn());
    assertEquals(200, dto.getBoy());
    assertEquals("data", dto.getDrawingData());
  }

  @Test
  void measureUpdateDto_shouldThrowWhenQuantityNull() {
    var update = new WriteRequests.MeasureUpdate(1L, null, 100, 200, "data");
    assertThrows(ApiException.class, update::dto);
  }

  @Test
  void measureUpdateDto_shouldThrowWhenEnNull() {
    var update = new WriteRequests.MeasureUpdate(1L, 2, null, 200, "data");
    assertThrows(ApiException.class, update::dto);
  }

  @Test
  void measureUpdateDto_shouldThrowWhenBoyNull() {
    var update = new WriteRequests.MeasureUpdate(1L, 2, 100, null, "data");
    assertThrows(ApiException.class, update::dto);
  }
}
