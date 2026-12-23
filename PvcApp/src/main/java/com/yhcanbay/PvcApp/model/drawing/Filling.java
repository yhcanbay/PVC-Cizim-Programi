package com.yhcanbay.PvcApp.model.drawing;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.yhcanbay.PvcApp.model.Materials;
import com.yhcanbay.PvcApp.model.Product;
import java.util.Map;
import java.util.Set;

/** Glass or panelling. The area is the outer size on purpose; no profile width is deducted. */
@JsonIgnoreProperties(ignoreUnknown = true)
public record Filling(
    @JsonProperty("genislik") int width,
    @JsonProperty("yukseklik") int height,
    @JsonProperty("dolguTipi") String type)
    implements DrawingPart {

  /** Filling names in drawings, including those of early versions, and what they are sold as. */
  public static final Map<String, Product> PRICED =
      Map.ofEntries(
          Map.entry("TEK_CAM", Product.TEK_CAM),
          Map.entry("CIFT_CAM", Product.CIFT_CAM),
          Map.entry("ISICAM", Product.ISI_CAM),
          Map.entry("ISI_CAM", Product.ISI_CAM),
          Map.entry("SINERJI_ISICAM", Product.SINERJI),
          Map.entry("SINERJI", Product.SINERJI),
          Map.entry("BUZLU_ISICAM", Product.BUZLU_ISI_CAM),
          Map.entry("BUZLU_ISI_CAM", Product.BUZLU_ISI_CAM),
          Map.entry("BUZLU_TEK_CAM", Product.BUZLU_TEK_CAM),
          Map.entry("BUZLU_CIFT_CAM", Product.BUZLU_CIFT_CAM),
          Map.entry("LAMBIRI", Product.LAMBIRI));

  /** Empty areas, and glass of unknown type in early drawings, stay out of the quote. */
  public static final Set<String> UNPRICED = Set.of("BOS", "CAM");

  @Override
  public void measure(Materials materials, Profile profile) {
    var product = PRICED.get(type);
    if (product != null) materials.addArea(product, width, height);
  }
}
