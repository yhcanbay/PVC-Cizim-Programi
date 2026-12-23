package com.yhcanbay.PvcApp.model.drawing;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.yhcanbay.PvcApp.model.Materials;
import com.yhcanbay.PvcApp.model.drawing.enums.Direction;

/** A profile that splits an area in two. */
@JsonIgnoreProperties(ignoreUnknown = true)
public record Slat(
    @JsonProperty("genislik") int width,
    @JsonProperty("yukseklik") int height,
    @JsonProperty("yon") Direction direction,
    @JsonProperty("parca1") DrawingPart first,
    @JsonProperty("parca2") DrawingPart second)
    implements DrawingPart {

  @Override
  public void measure(Materials materials, Profile profile) {
    materials.addLength(profile.frame(), direction == Direction.YATAY ? width : height);
    first.measure(materials, profile);
    second.measure(materials, profile);
  }
}
