package com.yhcanbay.PvcApp.model.drawing;

import com.yhcanbay.PvcApp.model.Product;
import java.util.Map;
import java.util.Set;

/** The series and colour chosen for the frame; they price every profile inside it. */
public record Profile(String series, String colour) {
  /** Series names in drawings and the prefix of their price codes. */
  public static final Map<String, String> SERIES =
      Map.of("WINAS_60", "WIN60", "WINAS_70", "WIN70", "SURME_SERISI", "SURME");

  public static final Set<String> COLOURS = Set.of("BEYAZ", "KAHVERENGI", "ANTRASIT");

  /** Frames, slats and window sashes. */
  public Product frame() {
    return Product.valueOf(SERIES.get(series) + "_" + colour);
  }

  public Product doorSash() {
    return Product.valueOf("KAPI_PROFILI_" + colour);
  }
}
