package com.yhcanbay.PvcApp.security;

import static org.junit.jupiter.api.Assertions.*;

import com.yhcanbay.PvcApp.dto.DtoPvcMeasure;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class DrawingValidatorAiTests {
  private DrawingValidator validator;

  @BeforeEach
  void setUp() {
    validator = new DrawingValidator();
  }

  private DtoPvcMeasure createMeasure(String drawingJson) {
    return DtoPvcMeasure.builder()
        .en(1000)
        .boy(2000)
        .quantity(1)
        .drawingData(drawingJson)
        .build();
  }

  @Test
  void validVerticalSlatSucceeds() {
    String json = """
        {"id":"kasa","tip":"KASA","genislik":1000,"yukseklik":2000,"profilSerisi":"WINAS_70","profilRengi":"BEYAZ","icerik":
          {"id":"kayit","tip":"KAYIT","genislik":1000,"yukseklik":2000,"yon":"DIKEY","oran":0.5,"splitOffset":500,
           "parca1":{"id":"p1","tip":"DOLGU","genislik":500,"yukseklik":2000,"dolguTipi":"ISICAM"},
           "parca2":{"id":"p2","tip":"DOLGU","genislik":500,"yukseklik":2000,"dolguTipi":"ISICAM"}}}
        """;
    assertDoesNotThrow(() -> validator.validate(createMeasure(json)));
  }

  @Test
  void validHorizontalSlatSucceeds() {
    String json = """
        {"id":"kasa","tip":"KASA","genislik":1000,"yukseklik":2000,"profilSerisi":"WINAS_70","profilRengi":"BEYAZ","icerik":
          {"id":"kayit","tip":"KAYIT","genislik":1000,"yukseklik":2000,"yon":"YATAY","oran":0.5,
           "parca1":{"id":"p1","tip":"DOLGU","genislik":1000,"yukseklik":1000,"dolguTipi":"ISICAM"},
           "parca2":{"id":"p2","tip":"DOLGU","genislik":1000,"yukseklik":1000,"dolguTipi":"ISICAM"}}}
        """;
    assertDoesNotThrow(() -> validator.validate(createMeasure(json)));
  }

  @Test
  void invalidSlatDirectionThrowsException() {
    String json = """
        {"id":"kasa","tip":"KASA","genislik":1000,"yukseklik":2000,"profilSerisi":"WINAS_70","profilRengi":"BEYAZ","icerik":
          {"id":"kayit","tip":"KAYIT","genislik":1000,"yukseklik":2000,"yon":"YANLIS","oran":0.5,
           "parca1":{"id":"p1","tip":"DOLGU","genislik":500,"yukseklik":2000,"dolguTipi":"ISICAM"},
           "parca2":{"id":"p2","tip":"DOLGU","genislik":500,"yukseklik":2000,"dolguTipi":"ISICAM"}}}
        """;
    assertThrows(ApiException.class, () -> validator.validate(createMeasure(json)));
  }

  @Test
  void nonNumberRatioThrowsException() {
    String json = """
        {"id":"kasa","tip":"KASA","genislik":1000,"yukseklik":2000,"profilSerisi":"WINAS_70","profilRengi":"BEYAZ","icerik":
          {"id":"kayit","tip":"KAYIT","genislik":1000,"yukseklik":2000,"yon":"DIKEY","oran":"abc",
           "parca1":{"id":"p1","tip":"DOLGU","genislik":500,"yukseklik":2000,"dolguTipi":"ISICAM"},
           "parca2":{"id":"p2","tip":"DOLGU","genislik":500,"yukseklik":2000,"dolguTipi":"ISICAM"}}}
        """;
    assertThrows(ApiException.class, () -> validator.validate(createMeasure(json)));
  }

  @Test
  void outOfBoundsRatioThrowsException() {
    String json = """
        {"id":"kasa","tip":"KASA","genislik":1000,"yukseklik":2000,"profilSerisi":"WINAS_70","profilRengi":"BEYAZ","icerik":
          {"id":"kayit","tip":"KAYIT","genislik":1000,"yukseklik":2000,"yon":"DIKEY","oran":1.5,
           "parca1":{"id":"p1","tip":"DOLGU","genislik":500,"yukseklik":2000,"dolguTipi":"ISICAM"},
           "parca2":{"id":"p2","tip":"DOLGU","genislik":500,"yukseklik":2000,"dolguTipi":"ISICAM"}}}
        """;
    assertThrows(ApiException.class, () -> validator.validate(createMeasure(json)));
  }

  @Test
  void invalidSplitOffsetThrowsException() {
    String json = """
        {"id":"kasa","tip":"KASA","genislik":1000,"yukseklik":2000,"profilSerisi":"WINAS_70","profilRengi":"BEYAZ","icerik":
          {"id":"kayit","tip":"KAYIT","genislik":1000,"yukseklik":2000,"yon":"DIKEY","oran":0.5,"splitOffset":1500,
           "parca1":{"id":"p1","tip":"DOLGU","genislik":500,"yukseklik":2000,"dolguTipi":"ISICAM"},
           "parca2":{"id":"p2","tip":"DOLGU","genislik":500,"yukseklik":2000,"dolguTipi":"ISICAM"}}}
        """;
    assertThrows(ApiException.class, () -> validator.validate(createMeasure(json)));
  }

  @Test
  void unknownNodeTypeThrowsException() {
    String json = """
        {"id":"kasa","tip":"KASA","genislik":1000,"yukseklik":2000,"profilSerisi":"WINAS_70","profilRengi":"BEYAZ","icerik":
          {"id":"bilinmeyen","tip":"BILINMEYEN","genislik":1000,"yukseklik":2000}}
        """;
    assertThrows(ApiException.class, () -> validator.validate(createMeasure(json)));
  }
}
