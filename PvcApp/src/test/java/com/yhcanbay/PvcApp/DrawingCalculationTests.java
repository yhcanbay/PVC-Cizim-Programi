package com.yhcanbay.PvcApp;

import static org.junit.jupiter.api.Assertions.*;

import com.yhcanbay.PvcApp.dto.*;
import com.yhcanbay.PvcApp.model.*;
import com.yhcanbay.PvcApp.model.drawing.Frame;
import com.yhcanbay.PvcApp.model.drawing.enums.WindowOpeningType;
import com.yhcanbay.PvcApp.security.DrawingValidator;
import java.math.BigDecimal;
import java.util.Set;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.*;

class DrawingCalculationTests {
  /** 1000 x 2000 mm frame filled by a single sash, so every perimeter is 6 m. */
  static String drawing(String colour, String sash) {
    return """
        {"id":"frame","tip":"KASA","genislik":1000,"yukseklik":2000,"profilSerisi":"WINAS_70",
         "profilTipi":"L_KASA","profilRengi":"%s","icerik":
          {"id":"sash","tip":"KANAT","genislik":1000,"yukseklik":2000,%s,"icerik":
            {"id":"fill","tip":"DOLGU","genislik":1000,"yukseklik":2000,"dolguTipi":"ISICAM"}}}
        """
        .formatted(colour, sash);
  }

  static String window(String opening) {
    return "\"kanatTipi\":\"PENCERE\",\"pencereAcilimTipi\":\"" + opening + "\"";
  }

  static String door(String type) {
    return "\"kanatTipi\":\"KAPI\",\"kapiTipi\":\"" + type + "\"";
  }

  static void assertQuantity(Materials materials, Product product, String expected) {
    assertEquals(0, new BigDecimal(expected).compareTo(materials.of(product)), product.name());
  }

  @ParameterizedTest
  @CsvSource({
    "SAGA_TEK,TEK_ACILIM_ISPANYOLET",
    "SOLA_TEK,TEK_ACILIM_ISPANYOLET",
    "SAGA_CIFT,CIFT_ACILIM_AKSESUARI",
    "SOLA_CIFT,CIFT_ACILIM_AKSESUARI",
    "VASISTAS,VASISTAS_AKSESUARI"
  })
  void everyWindowOpeningCountsItsAccessory(String opening, Product accessory) throws Exception {
    var materials = Frame.measure(drawing("BEYAZ", window(opening)));
    assertQuantity(materials, accessory, "1");
    // Frame and sash.
    assertQuantity(materials, Product.WIN70_BEYAZ, "12");
    assertEquals(
        Set.of(Product.WIN70_BEYAZ, accessory, Product.ISI_CAM), materials.asMap().keySet());
  }

  @ParameterizedTest
  @EnumSource(WindowOpeningType.class)
  void calculationAndValidationUseTheSameOpeningNames(WindowOpeningType opening) {
    var measure =
        DtoPvcMeasure.builder()
            .en(1000)
            .boy(2000)
            .quantity(1)
            .drawingData(drawing("BEYAZ", window(opening.name())))
            .build();
    assertDoesNotThrow(() -> new DrawingValidator().validate(measure));
  }

  @ParameterizedTest
  @CsvSource({
    "BEYAZ,WIN70_BEYAZ,KAPI_PROFILI_BEYAZ",
    "KAHVERENGI,WIN70_KAHVERENGI,KAPI_PROFILI_KAHVERENGI",
    "ANTRASIT,WIN70_ANTRASIT,KAPI_PROFILI_ANTRASIT"
  })
  void doorProfileIsCountedInTheFrameColour(String colour, Product frame, Product door)
      throws Exception {
    var materials = Frame.measure(drawing(colour, door("BALKON_SAGA")));
    assertQuantity(materials, frame, "6");
    assertQuantity(materials, door, "6");
    assertQuantity(materials, Product.BALKON_KILIDI, "1");
    assertEquals(
        Set.of(frame, door, Product.BALKON_KILIDI, Product.ISI_CAM), materials.asMap().keySet());
  }

  @ParameterizedTest
  @CsvSource({"DIKEY,2", "YATAY,1"})
  void aSlatAddsItsLength(String direction, String metres) throws Exception {
    String fill =
        "{\"id\":\"%s\",\"tip\":\"DOLGU\",\"genislik\":500,\"yukseklik\":1000,\"dolguTipi\":\"%s\"}";
    var materials =
        Frame.measure(
            """
            {"id":"frame","tip":"KASA","genislik":1000,"yukseklik":2000,
             "profilSerisi":"SURME_SERISI","profilRengi":"BEYAZ","icerik":
              {"id":"slat","tip":"KAYIT","genislik":1000,"yukseklik":2000,"yon":"%s","oran":0.5,
               "parca1":%s,"parca2":%s}}
            """
                .formatted(direction, fill.formatted("a", "LAMBIRI"), fill.formatted("b", "BOS")));
    assertQuantity(
        materials, Product.SURME_BEYAZ, new BigDecimal(metres).add(new BigDecimal(6)).toString());
    assertQuantity(materials, Product.LAMBIRI, "0.5");
    assertEquals(Set.of(Product.SURME_BEYAZ, Product.LAMBIRI), materials.asMap().keySet());
  }

  /** Confirmed business rule: glass is priced from the outer size, without deducting profiles. */
  @Test
  void glassAreaUsesTheOuterSize() throws Exception {
    assertQuantity(
        Frame.measure(drawing("BEYAZ", window("SAGA_TEK"))), Product.ISI_CAM, "2");
  }
}
