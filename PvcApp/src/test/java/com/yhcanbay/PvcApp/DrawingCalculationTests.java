package com.yhcanbay.PvcApp;

import static org.junit.jupiter.api.Assertions.*;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.yhcanbay.PvcApp.dto.*;
import com.yhcanbay.PvcApp.model.drawing.Frame;
import com.yhcanbay.PvcApp.model.drawing.enums.WindowOpeningType;
import com.yhcanbay.PvcApp.security.DrawingValidator;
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

  static DtoCalculatingResult calculate(String drawing) throws Exception {
    return new ObjectMapper()
        .readValue(drawing, Frame.class)
        .hesapla(new DtoCalculatingResult());
  }

  @ParameterizedTest
  @CsvSource({
    "SAGA_TEK,1,0,0",
    "SOLA_TEK,1,0,0",
    "SAGA_CIFT,0,1,0",
    "SOLA_CIFT,0,1,0",
    "VASISTAS,0,0,1"
  })
  void everyWindowOpeningCountsItsAccessory(
      String opening, float single, float doubleOpening, float vasistas) throws Exception {
    var result = calculate(drawing("BEYAZ", window(opening)));
    assertEquals(single, result.getTEK_ACILIM_ISPANYOLET());
    assertEquals(doubleOpening, result.getCIFT_ACILIM_AKSESUARI());
    assertEquals(vasistas, result.getVASISTAS_AKSESUARI());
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
  @CsvSource({"BEYAZ,6,0,0", "KAHVERENGI,0,6,0", "ANTRASIT,0,0,6"})
  void doorProfileIsCountedInTheFrameColour(
      String colour, float white, float brown, float anthracite) throws Exception {
    var result = calculate(drawing(colour, door("BALKON_SAGA")));
    assertEquals(white, result.getKAPI_PROFILI_BEYAZ());
    assertEquals(brown, result.getKAPI_PROFILI_KAHVERENGI());
    assertEquals(anthracite, result.getKAPI_PROFILI_ANTRASIT());
    assertEquals(1, result.getBALKON_KILIDI());
  }

  /** Confirmed business rule: glass is priced from the outer size, without deducting profiles. */
  @Test
  void glassAreaUsesTheOuterSize() throws Exception {
    assertEquals(2f, calculate(drawing("BEYAZ", window("SAGA_TEK"))).getISI_CAM());
  }
}
