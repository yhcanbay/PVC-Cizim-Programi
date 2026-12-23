package com.yhcanbay.PvcApp.model.drawing;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.yhcanbay.PvcApp.model.Materials;
import com.yhcanbay.PvcApp.model.drawing.enums.DoorOpeningType;
import com.yhcanbay.PvcApp.model.drawing.enums.SashType;
import com.yhcanbay.PvcApp.model.drawing.enums.WindowOpeningType;

/** A window or door that opens. */
@JsonIgnoreProperties(ignoreUnknown = true)
public record Sash(
    @JsonProperty("genislik") int width,
    @JsonProperty("yukseklik") int height,
    @JsonProperty("kanatTipi") SashType type,
    @JsonProperty("pencereAcilimTipi") WindowOpeningType windowOpening,
    // The alias is the name used by early versions.
    @JsonProperty("kapiTipi") @JsonAlias("kapiAcilimTipi") DoorOpeningType doorOpening,
    @JsonProperty("icerik") DrawingPart content)
    implements DrawingPart {

  @Override
  public void measure(Materials materials, Profile profile) {
    boolean door = type == SashType.KAPI;
    materials.addPerimeter(door ? profile.doorSash() : profile.frame(), width, height);
    materials.addPiece(door ? doorOpening.lock : windowOpening.accessory);
    content.measure(materials, profile);
  }
}
