package com.yhcanbay.PvcApp.security;

import static org.junit.jupiter.api.Assertions.*;

import com.yhcanbay.PvcApp.dto.DtoPvcMeasure;
import org.junit.jupiter.api.Test;

class DrawingValidatorAiTests {

  @Test
  void validatesSlatAndInvalidCases() {
    var validator = new DrawingValidator();

    String validSlatJson = "{" +
        "\"tip\":\"KASA\",\"genislik\":1000,\"yukseklik\":1000,\"id\":\"kasa1\"," +
        "\"profilSerisi\":\"WINAS_60\",\"profilRengi\":\"BEYAZ\"," +
        "\"icerik\":{" +
        "\"tip\":\"KAYIT\",\"genislik\":1000,\"yukseklik\":1000,\"id\":\"kayit1\"," +
        "\"yon\":\"DIKEY\",\"oran\":0.5,\"splitOffset\":500," +
        "\"parca1\":{" +
        "\"tip\":\"DOLGU\",\"genislik\":500,\"yukseklik\":1000,\"id\":\"p1\",\"dolguTipi\":\"BOS\"" +
        "},\"parca2\":{" +
        "\"tip\":\"DOLGU\",\"genislik\":500,\"yukseklik\":1000,\"id\":\"p2\",\"dolguTipi\":\"BOS\"" +
        "}" +
        "}" +
        "}";

    var measure = DtoPvcMeasure.builder()
        .en(1000)
        .boy(1000)
        .quantity(1)
        .drawingData(validSlatJson)
        .build();

    assertDoesNotThrow(() -> validator.validate(measure));

    String invalidDirectionJson = validSlatJson.replace("\"yon\":\"DIKEY\"", "\"yon\":\"YANLIS\"");
    var measureInvalidDir = DtoPvcMeasure.builder()
        .en(1000)
        .boy(1000)
        .quantity(1)
        .drawingData(invalidDirectionJson)
        .build();
    assertThrows(ApiException.class, () -> validator.validate(measureInvalidDir));

    String invalidRatioJson = validSlatJson.replace("\"oran\":0.5", "\"oran\":1.5");
    var measureInvalidRatio = DtoPvcMeasure.builder()
        .en(1000)
        .boy(1000)
        .quantity(1)
        .drawingData(invalidRatioJson)
        .build();
    assertThrows(ApiException.class, () -> validator.validate(measureInvalidRatio));

    String invalidOffsetJson = validSlatJson.replace("\"splitOffset\":500", "\"splitOffset\":1500");
    var measureInvalidOffset = DtoPvcMeasure.builder()
        .en(1000)
        .boy(1000)
        .quantity(1)
        .drawingData(invalidOffsetJson)
        .build();
    assertThrows(ApiException.class, () -> validator.validate(measureInvalidOffset));

    String unknownTipJson = validSlatJson.replace("\"tip\":\"KAYIT\"", "\"tip\":\"BILINMEYEN\"");
    var measureUnknownTip = DtoPvcMeasure.builder()
        .en(1000)
        .boy(1000)
        .quantity(1)
        .drawingData(unknownTipJson)
        .build();
    assertThrows(ApiException.class, () -> validator.validate(measureUnknownTip));
  }
}
