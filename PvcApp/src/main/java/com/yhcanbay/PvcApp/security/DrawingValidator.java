package com.yhcanbay.PvcApp.security;

import com.fasterxml.jackson.core.*;
import com.fasterxml.jackson.databind.*;
import com.yhcanbay.PvcApp.dto.DtoPvcMeasure;
import java.nio.charset.StandardCharsets;
import java.util.*;
import org.springframework.stereotype.Component;

@Component
public class DrawingValidator {
  private final ObjectMapper mapper =
      new ObjectMapper(
          JsonFactory.builder()
              .streamReadConstraints(
                  StreamReadConstraints.builder()
                      .maxNestingDepth(40)
                      .maxStringLength(262144)
                      .build())
              .build());

  public void validate(DtoPvcMeasure d) {
    if (d.getEn() < 100
        || d.getEn() > 5000
        || d.getBoy() < 100
        || d.getBoy() > 5000
        || d.getQuantity() < 1
        || d.getQuantity() > 1000
        || d.getDrawingData() == null
        || d.getDrawingData().getBytes(StandardCharsets.UTF_8).length > 262144)
      throw ApiException.invalid();
    try {
      var root = mapper.readTree(d.getDrawingData());
      if (!root.path("tip").asText().equals("KASA")
          || root.path("genislik").asInt() != d.getEn()
          || root.path("yukseklik").asInt() != d.getBoy()) throw ApiException.invalid();
      node(root, 0, new int[] {0}, new HashSet<>());
    } catch (java.io.IOException e) {
      throw ApiException.invalid();
    }
  }

  private void option(JsonNode n, String field, Set<String> values) {
    if (!values.contains(n.path(field).asText())) throw ApiException.invalid();
  }

  private void node(JsonNode n, int depth, int[] count, Set<String> ids) {
    if (!n.isObject() || depth > 32 || ++count[0] > 1024) throw ApiException.invalid();
    for (String field : List.of("genislik", "yukseklik")) {
      var v = n.path(field);
      if (!v.isIntegralNumber() || !v.canConvertToInt() || v.asInt() < 1 || v.asInt() > 5000)
        throw ApiException.invalid();
    }
    String id = n.path("id").asText();
    if (id.isEmpty() || id.length() > 100 || !ids.add(id)) throw ApiException.invalid();
    switch (n.path("tip").asText()) {
      case "KASA" -> {
        if (depth != 0) throw ApiException.invalid();
        option(n, "profilSerisi", Set.of("WINAS_60", "WINAS_70", "SURME_SERISI"));
        // Older saved drawings omit this display field; the editor already defaults it to L_KASA.
        if (n.hasNonNull("profilTipi"))
          option(n, "profilTipi", Set.of("L_KASA", "ORTA_KASA", "PERVAZLI_KASA"));
        option(n, "profilRengi", Set.of("BEYAZ", "KAHVERENGI", "ANTRASIT"));
        node(n.path("icerik"), depth + 1, count, ids);
      }
      case "KAYIT" -> {
        option(n, "yon", Set.of("YATAY", "DIKEY"));
        double ratio = n.path("oran").asDouble(-1);
        if (!n.path("oran").isNumber() || !Double.isFinite(ratio) || ratio <= 0 || ratio >= 1)
          throw ApiException.invalid();
        int axis =
            n.path(n.path("yon").asText().equals("DIKEY") ? "genislik" : "yukseklik").asInt();
        if (n.has("splitOffset")
            && (!n.path("splitOffset").isIntegralNumber()
                || !n.path("splitOffset").canConvertToInt()
                || n.path("splitOffset").asInt() <= 0
                || n.path("splitOffset").asInt() >= axis)) throw ApiException.invalid();
        node(n.path("parca1"), depth + 1, count, ids);
        node(n.path("parca2"), depth + 1, count, ids);
      }
      case "KANAT" -> {
        option(n, "kanatTipi", Set.of("PENCERE", "KAPI"));
        if (n.path("kanatTipi").asText().equals("PENCERE"))
          option(
              n,
              "pencereAcilimTipi",
              Set.of("SAGA_TEK", "SOLA_TEK", "SAGA_CIFT", "SOLA_CIFT", "VASISTAS"));
        else {
          String field = n.has("kapiTipi") ? "kapiTipi" : "kapiAcilimTipi";
          option(
              n,
              field,
              Set.of(
                  "BALKON_SAGA",
                  "BALKON_SOLA",
                  "KILITLI_SAGA",
                  "KILITLI_SOLA",
                  "IC_SAGA",
                  "IC_SOLA",
                  "WC_SAGA",
                  "WC_SOLA"));
        }
        node(n.path("icerik"), depth + 1, count, ids);
      }
      case "DOLGU" ->
          option(
              n,
              "dolguTipi",
              Set.of(
                  "TEK_CAM",
                  "CIFT_CAM",
                  "ISICAM",
                  "ISI_CAM",
                  "SINERJI_ISICAM",
                  "SINERJI",
                  "BUZLU_ISICAM",
                  "BUZLU_ISI_CAM",
                  "BUZLU_TEK_CAM",
                  "BUZLU_CIFT_CAM",
                  "LAMBIRI",
                  "CAM",
                  "BOS"));
      default -> throw ApiException.invalid();
    }
  }
}
